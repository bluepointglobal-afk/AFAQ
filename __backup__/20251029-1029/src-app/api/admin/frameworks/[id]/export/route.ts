import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { verifyAdminAccess } from '@/lib/admin-auth'
import { ENV } from '@/lib/env'

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(ENV.SUPABASE_URL, supabaseServiceKey)

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const { data: framework, error: fwError } = await supabaseAdmin
      .from('frameworks_master')
      .select('*')
      .eq('id', params.id)
      .single()

    if (fwError || !framework) {
      return NextResponse.json(
        { error: 'Framework not found' },
        { status: 404 }
      )
    }

    const { data: requirements, error: reqError } = await supabaseAdmin
      .from('frameworks_requirements')
      .select('*')
      .eq('framework_id', params.id)
      .order('requirement_code')

    if (reqError) {
      throw new Error(reqError.message)
    }

    const { data: mappings, error: mapError } = await supabaseAdmin
      .from('frameworks_mappings')
      .select('*')
      .eq('target_framework_id', params.id)

    if (mapError) {
      throw new Error(mapError.message)
    }

    const exportData = {
      framework,
      requirements: requirements || [],
      mappings: mappings || [],
      exported_at: new Date().toISOString(),
      export_version: '1.0'
    }

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${framework.framework_code}_${framework.version}_${new Date().toISOString().split('T')[0]}.json"`
      }
    })
  } catch (error: any) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to export framework' },
      { status: 500 }
    )
  }
}
