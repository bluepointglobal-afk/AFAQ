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
    const jurisdiction = searchParams.get('jurisdiction')
    const frameworkType = searchParams.get('type')
    const status = searchParams.get('status') || 'active'

    let query = supabaseAdmin
      .from('frameworks_master')
      .select('*')

    if (jurisdiction && jurisdiction !== 'all') {
      query = query.eq('jurisdiction', jurisdiction)
    }

    if (frameworkType && frameworkType !== 'all') {
      query = query.eq('framework_type', frameworkType)
    }

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const { data: frameworks, error } = await query.order('created_at', { ascending: false })

    if (error) {
      throw new Error(error.message)
    }

    const frameworksWithCounts = await Promise.all(
      frameworks.map(async (fw) => {
        const { count } = await supabaseAdmin
          .from('frameworks_requirements')
          .select('*', { count: 'exact', head: true })
          .eq('framework_id', fw.id)

        return {
          ...fw,
          requirements_count: count || 0
        }
      })
    )

    return NextResponse.json(frameworksWithCounts)
  } catch (error: any) {
    console.error('List frameworks error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch frameworks' },
      { status: 500 }
    )
  }
}
