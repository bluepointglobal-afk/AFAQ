import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { projectId, data } = body

    if (!projectId || !data || !Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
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

    // Validate and parse metrics
    const metricsToInsert = []
    const errors: string[] = []

    for (let i = 0; i < data.length; i++) {
      const entry = data[i]
      
      // Validate required fields
      if (!entry.category || !entry.subcategory || !entry.unit || !entry.period_start || !entry.period_end) {
        errors.push(`Row ${i + 1}: Missing required fields`)
        continue
      }

      // Validate numeric value
      const value = parseFloat(entry.value)
      if (isNaN(value) || !isFinite(value)) {
        errors.push(`Row ${i + 1}: Invalid numeric value "${entry.value}"`)
        continue
      }

      // Validate dates
      if (isNaN(Date.parse(entry.period_start)) || isNaN(Date.parse(entry.period_end))) {
        errors.push(`Row ${i + 1}: Invalid date format`)
        continue
      }

      metricsToInsert.push({
        project_id: projectId,
        metric_name: `${entry.category}_${entry.subcategory}`,
        value,
        unit: entry.unit,
        period_start: entry.period_start,
        period_end: entry.period_end,
        category: entry.category,
        subcategory: entry.subcategory,
        data_source: 'manual_entry',
        notes: entry.notes || null,
        data_quality_score: 'high',
        framework_mappings: {},
        calculation_details: {},
      })
    }

    if (metricsToInsert.length === 0) {
      return NextResponse.json({ 
        error: 'No valid data to insert', 
        validationErrors: errors 
      }, { status: 400 })
    }

    // Insert metrics
    for (const metric of metricsToInsert) {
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
      rowsInserted: metricsToInsert.length,
      validationErrors: errors.length > 0 ? errors : undefined
    })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to upload data' },
      { status: 500 }
    )
  }
}
