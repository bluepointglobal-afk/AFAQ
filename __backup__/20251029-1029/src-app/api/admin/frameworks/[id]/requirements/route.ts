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
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    let query = supabaseAdmin
      .from('frameworks_requirements')
      .select('*')
      .eq('framework_id', params.id)

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    const { data: requirements, error } = await query.order('requirement_code')

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json(requirements)
  } catch (error: any) {
    console.error('Get requirements error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch requirements' },
      { status: 500 }
    )
  }
}
