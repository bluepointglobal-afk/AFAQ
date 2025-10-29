import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { verifyAdminAccess } from '@/lib/admin-auth'
import { ENV } from '@/lib/env'

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(ENV.SUPABASE_URL, supabaseServiceKey)

export async function GET(request: NextRequest) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const frameworkId = searchParams.get('framework_id')

    let query = supabaseAdmin
      .from('frameworks_mappings')
      .select('*')

    if (frameworkId) {
      query = query.eq('target_framework_id', frameworkId)
    }

    const { data: mappings, error } = await query

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json(mappings)
  } catch (error: any) {
    console.error('Get mappings error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch mappings' },
      { status: 500 }
    )
  }
}
