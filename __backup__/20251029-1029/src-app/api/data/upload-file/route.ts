import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parse } from 'csv-parse/sync'
import * as XLSX from 'xlsx'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const projectId = formData.get('projectId') as string

    if (!file || !projectId) {
      return NextResponse.json({ error: 'Missing file or project ID' }, { status: 400 })
    }

    // Verify project ownership
    const { data: project } = await supabase
      .from('projects')
      .select('id, companies!inner(user_id)')
      .eq('id', projectId)
      .eq('companies.user_id', user.id)
      .single()

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    let records: any[] = []
    const fileName = file.name.toLowerCase()

    // Parse based on file type
    if (fileName.endsWith('.csv')) {
      const text = await file.text()
      records = parse(text, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      })
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'buffer' })
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      records = XLSX.utils.sheet_to_json(sheet)
    } else {
      return NextResponse.json({ 
        error: 'Unsupported file format. Please use CSV or Excel (.xlsx, .xls)' 
      }, { status: 400 })
    }

    if (records.length === 0) {
      return NextResponse.json({ error: 'No data found in file' }, { status: 400 })
    }

    // Validate required headers
    const requiredHeaders = ['category', 'subcategory', 'value', 'unit', 'period_start', 'period_end']
    const firstRecord = records[0]
    const headerKeys = Object.keys(firstRecord).map(k => k.toLowerCase())
    
    const missingHeaders = requiredHeaders.filter(h => !headerKeys.includes(h))
    if (missingHeaders.length > 0) {
      return NextResponse.json({ 
        error: `Missing required columns: ${missingHeaders.join(', ')}` 
      }, { status: 400 })
    }

    // Parse and validate data rows
    const metrics = []
    const errors: string[] = []

    for (let i = 0; i < records.length; i++) {
      const record = records[i]
      
      // Normalize keys to lowercase
      const normalizedRecord: any = {}
      Object.keys(record).forEach(key => {
        normalizedRecord[key.toLowerCase()] = record[key]
      })

      // Validate required fields
      if (!normalizedRecord.category || !normalizedRecord.subcategory || 
          !normalizedRecord.unit || !normalizedRecord.period_start || 
          !normalizedRecord.period_end) {
        errors.push(`Row ${i + 2}: Missing required fields`)
        continue
      }

      // Validate numeric value
      const value = parseFloat(normalizedRecord.value)
      if (isNaN(value) || !isFinite(value)) {
        errors.push(`Row ${i + 2}: Invalid numeric value "${normalizedRecord.value}"`)
        continue
      }

      // Validate dates (YYYY-MM-DD format)
      if (isNaN(Date.parse(normalizedRecord.period_start)) || 
          isNaN(Date.parse(normalizedRecord.period_end))) {
        errors.push(`Row ${i + 2}: Invalid date format (use YYYY-MM-DD)`)
        continue
      }

      metrics.push({
        project_id: projectId,
        metric_name: `${normalizedRecord.category}_${normalizedRecord.subcategory}`,
        value,
        unit: normalizedRecord.unit,
        period_start: normalizedRecord.period_start,
        period_end: normalizedRecord.period_end,
        category: normalizedRecord.category,
        subcategory: normalizedRecord.subcategory,
        data_source: 'file_upload',
        notes: normalizedRecord.notes || null,
        data_quality_score: 'medium',
        framework_mappings: {},
        calculation_details: {},
      })
    }

    if (metrics.length === 0) {
      return NextResponse.json({ 
        error: 'No valid data rows found',
        validationErrors: errors
      }, { status: 400 })
    }

    // Insert metrics with error handling
    for (const metric of metrics) {
      const { error: insertError } = await supabase
        .from('structured_metrics' as any)
        .insert(metric)
      
      if (insertError) {
        console.error('Insert error:', insertError)
        return NextResponse.json({ 
          error: 'Failed to save metrics to database',
          details: insertError.message 
        }, { status: 500 })
      }
    }

    return NextResponse.json({ 
      success: true, 
      rowsProcessed: metrics.length,
      validationErrors: errors.length > 0 ? errors : undefined
    })
  } catch (error: any) {
    console.error('File upload error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to process file' },
      { status: 500 }
    )
  }
}
