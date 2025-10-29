import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ComplianceTracker from '@/components/ComplianceTracker'

export default async function CompliancePage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  const { data: project } = await supabase
    .from('projects')
    .select(`
      *,
      companies!inner (
        name,
        country,
        user_id
      )
    `)
    .eq('id', params.id)
    .eq('companies.user_id', user.id)
    .single()

  if (!project) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-2xl font-bold text-blue-600">
                AFAQ v2
              </Link>
              <span className="text-gray-400">/</span>
              <Link href={`/projects/${params.id}`} className="text-gray-600 hover:text-gray-900">
                {project.name}
              </Link>
              <span className="text-gray-400">/</span>
              <span className="text-gray-600">Compliance Tracking</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user.email}</span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="text-sm text-gray-600 hover:text-gray-900">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Compliance Tracking</h1>
          <p className="text-gray-600">
            Monitor your progress across ISSB requirements and regional frameworks
          </p>
        </div>

        <ComplianceTracker projectId={params.id} countryCode={project.companies.country || ''} />
      </main>
    </div>
  )
}
