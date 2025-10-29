import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import AIAssistant from '@/components/AIAssistant'

export default async function ProjectPage({ params }: { params: { id: string } }) {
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
        industry,
        country,
        company_size,
        user_id
      )
    `)
    .eq('id', params.id)
    .eq('companies.user_id', user.id)
    .single()

  if (!project) {
    redirect('/dashboard')
  }

  const { data: jurisdiction } = await supabase
    .from('jurisdiction_profiles')
    .select('*')
    .eq('country_code', project.companies.country || '')
    .single()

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
              <span className="text-gray-600">{project.name}</span>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-4">{project.name}</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Company:</span>
                  <p className="font-medium">{project.companies.name}</p>
                </div>
                <div>
                  <span className="text-gray-500">Industry:</span>
                  <p className="font-medium">{project.companies.industry}</p>
                </div>
                <div>
                  <span className="text-gray-500">Country:</span>
                  <p className="font-medium">{project.companies.country}</p>
                </div>
                <div>
                  <span className="text-gray-500">Regional Mode:</span>
                  <p className="font-medium">{(project as any).regional_mode || 'GCC'}</p>
                </div>
                <div>
                  <span className="text-gray-500">Materiality:</span>
                  <p className="font-medium capitalize">{(project as any).materiality_mode || 'ISSB'}</p>
                </div>
                <div>
                  <span className="text-gray-500">Assurance:</span>
                  <p className="font-medium capitalize">{(project as any).assurance_intent || 'None'}</p>
                </div>
              </div>
            </div>

            {jurisdiction && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-3">
                  📋 {jurisdiction.country_name} Regulatory Requirements
                </h3>
                <div className="space-y-2 text-sm text-blue-800">
                  <p><strong>Authority:</strong> {jurisdiction.authority}</p>
                  <p><strong>ISSB Status:</strong> {jurisdiction.issb_adoption_status}</p>
                  {jurisdiction.issb_effective_date && (
                    <p><strong>ISSB Effective Date:</strong> {jurisdiction.issb_effective_date}</p>
                  )}
                  <p className="mt-3">{jurisdiction.regulatory_notes}</p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <Link href={`/projects/${params.id}/upload`} className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                  <div className="text-2xl mb-2">📊</div>
                  <div className="font-medium">Upload Data</div>
                  <div className="text-xs text-gray-500">Add emissions, energy data</div>
                </Link>
                <Link href={`/projects/${params.id}/compliance`} className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                  <div className="text-2xl mb-2">✅</div>
                  <div className="font-medium">Track Compliance</div>
                  <div className="text-xs text-gray-500">ISSB + regional status</div>
                </Link>
                <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                  <div className="text-2xl mb-2">📄</div>
                  <div className="font-medium">Generate Report</div>
                  <div className="text-xs text-gray-500">ISSB, GRI, regional</div>
                </button>
                <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                  <div className="text-2xl mb-2">🔍</div>
                  <div className="font-medium">View Insights</div>
                  <div className="text-xs text-gray-500">AI-powered analysis</div>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <AIAssistant projectId={params.id} />
          </div>
        </div>
      </main>
    </div>
  )
}
