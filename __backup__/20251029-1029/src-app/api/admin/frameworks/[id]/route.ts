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
    const { data: framework, error } = await supabaseAdmin
      .from('frameworks_master')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error || !framework) {
      return NextResponse.json(
        { error: 'Framework not found' },
        { status: 404 }
      )
    }

    const { count } = await supabaseAdmin
      .from('frameworks_requirements')
      .select('*', { count: 'exact', head: true })
      .eq('framework_id', params.id)

    return NextResponse.json({
      ...framework,
      requirements_count: count || 0
    })
  } catch (error: any) {
    console.error('Get framework error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch framework' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const body = await request.json()

    const { data, error } = await supabaseAdmin
      .from('frameworks_master')
      .update({
        name: body.name,
        version: body.version,
        jurisdiction: body.jurisdiction,
        framework_type: body.framework_type,
        applicability_rules: body.applicability_rules,
        status: body.status,
        effective_date: body.effective_date,
        description: body.description,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Update framework error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update framework' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const hard = searchParams.get('hard') === 'true'

    if (hard) {
      const { error } = await supabaseAdmin
        .from('frameworks_master')
        .delete()
        .eq('id', params.id)

      if (error) {
        throw new Error(error.message)
      }
    } else {
      const { error } = await supabaseAdmin
        .from('frameworks_master')
        .update({ status: 'archived' })
        .eq('id', params.id)

      if (error) {
        throw new Error(error.message)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete framework error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete framework' },
      { status: 500 }
    )
  }
}
