import { NextRequest, NextResponse } from 'next/server'
import { extractTextFromPDF } from '@/lib/framework-parser/pdf-extractor'
import { parseFrameworkDocument } from '@/lib/framework-parser/parser'
import { importFrameworkToDatabase } from '@/lib/framework-parser/importer'
import { generateCrossFrameworkMappings } from '@/lib/framework-parser/mapper'
import { verifyAdminAccess } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const frameworkName = formData.get('frameworkName') as string
    const jurisdiction = formData.get('jurisdiction') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!frameworkName) {
      return NextResponse.json(
        { error: 'Framework name is required' },
        { status: 400 }
      )
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Only PDF files are allowed' },
        { status: 400 }
      )
    }

    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 50MB' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    
    const pdfText = await extractTextFromPDF(buffer)
    
    const parsedFramework = await parseFrameworkDocument(
      pdfText,
      frameworkName,
      jurisdiction
    )
    
    const importResult = await importFrameworkToDatabase(parsedFramework)
    
    if (!importResult.success) {
      return NextResponse.json(
        { error: importResult.error },
        { status: 400 }
      )
    }

    const mappingResult = await generateCrossFrameworkMappings(
      importResult.framework_id!
    )

    return NextResponse.json({
      success: true,
      framework_id: importResult.framework_id,
      framework_code: parsedFramework.framework_code,
      requirements_count: importResult.requirements_count,
      mappings_created: mappingResult.mappings_created
    })
  } catch (error: any) {
    console.error('Ingestion error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to ingest framework' },
      { status: 500 }
    )
  }
}
