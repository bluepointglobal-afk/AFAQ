import { NextRequest, NextResponse } from 'next/server'
import { validateFramework } from '@/lib/framework-parser/validator'
import { verifyAdminAccess } from '@/lib/admin-auth'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAdminAccess(request)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  try {
    const report = await validateFramework(params.id)
    return NextResponse.json(report)
  } catch (error: any) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to validate framework' },
      { status: 500 }
    )
  }
}
