'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { CircularProgress } from '@/components/charts/circular-progress'
import { Sparkline } from '@/components/charts/sparkline'
import { 
  Plus, 
  CheckCircle, 
  TrendingUp, 
  ArrowRight, 
  Building2, 
  FileText,
  Upload,
  AlertCircle,
  BarChart3
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [companies, setCompanies] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      
      if (!currentUser) {
        router.push('/login')
        return
      }
      
      setUser(currentUser)

      const { data: companiesData } = await supabase
        .from('companies')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false })

      const { data: projectsData } = await supabase
        .from('projects')
        .select(`
          *,
          companies!inner (
            name,
            country,
            user_id
          )
        `)
        .eq('companies.user_id', currentUser.id)
        .order('created_at', { ascending: false })
      
      setCompanies(companiesData || [])
      setProjects(projectsData || [])
      setLoading(false)
    }
    
    loadData()
  }, [router])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  const hasCompany = companies && companies.length > 0
  
  const mockFrameworks = [
    { name: 'GRI', compliance: 89, color: 'success' },
    { name: 'TCFD', compliance: 78, color: 'brand' },
    { name: 'Saudi CMA', compliance: 94, color: 'success' },
    { name: 'Vision 2030', compliance: 72, color: 'warning' }
  ]

  return (
    <DashboardLayout>
      {!hasCompany ? (
        <div className="max-w-4xl mx-auto text-center py-16 animate-scale-in">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-2xl border border-white/20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-xl shadow-brand-500/30">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-display font-bold mb-4 bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent">
              Welcome to AFAQ v2
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              Let's get started with your ISSB-native ESG reporting journey.
              Our smart onboarding wizard will help you set up your company profile
              and understand your regulatory requirements.
            </p>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-xl shadow-brand-500/50 hover:shadow-2xl hover:scale-105 transition-all duration-300 rounded-xl font-semibold text-lg"
            >
              <Plus className="w-5 h-5" />
              Start Onboarding
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-slide-up">
          <section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl" style={{ backgroundSize: '200% 200%', animation: 'gradient 8s ease infinite' }} />
            
            <div className="relative z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent mb-2">
                    Welcome back, {user.email?.split('@')[0]}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    {companies?.[0]?.name || 'Your Company'} • ESG Reporting Dashboard
                  </p>
                </div>
                
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-xl shadow-brand-500/50 hover:shadow-2xl hover:scale-105 transition-all duration-300 rounded-xl font-semibold"
                >
                  <Plus className="w-5 h-5" />
                  New Project
                </Link>
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                {mockFrameworks.map((framework, idx) => (
                  <div
                    key={framework.name}
                    className={`bg-gradient-to-br ${
                      framework.color === 'success' 
                        ? 'from-success-500 to-success-600 shadow-success-500/30' 
                        : framework.color === 'warning'
                        ? 'from-warning-500 to-warning-600 shadow-warning-500/30'
                        : 'from-brand-500 to-brand-600 shadow-brand-500/30'
                    } text-white rounded-2xl p-6 shadow-xl hover:scale-105 transition-all duration-300`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <CheckCircle className="w-8 h-8" />
                      <span className={`text-sm font-semibold ${
                        framework.color === 'success' ? 'text-success-100' : 
                        framework.color === 'warning' ? 'text-warning-100' : 
                        'text-brand-100'
                      }`}>
                        {framework.name}
                      </span>
                    </div>
                    <div className="text-3xl font-bold mb-1">{framework.compliance}%</div>
                    <div className={`text-sm ${
                      framework.color === 'success' ? 'text-success-100' : 
                      framework.color === 'warning' ? 'text-warning-100' : 
                      'text-brand-100'
                    }`}>
                      Compliance
                    </div>
                    <div className="mt-3 h-8">
                      <Sparkline data={[65, 70, 75, 80, 85, framework.compliance]} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-3 gap-6">
            <div className="col-span-2 bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-display font-bold">Overall Compliance</h2>
                <div className="text-sm text-gray-500">2024</div>
              </div>
              
              <div className="flex items-center justify-center py-8">
                <CircularProgress percentage={81} size={240} strokeWidth={20} gradient />
              </div>
              
              <div className="text-center mt-6">
                <div className="text-5xl font-bold bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent mb-2">
                  81%
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Across all frameworks
                </p>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold mb-4">Priority Actions</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all cursor-pointer">
                  <div className="w-2 h-2 rounded-full bg-danger-500 mt-2 animate-pulse" />
                  <div className="flex-1">
                    <div className="font-medium text-sm mb-1">Upload Scope 3 Data</div>
                    <div className="text-xs text-gray-500">TCFD requirement</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-full bg-danger-50 text-danger-700 dark:bg-danger-900/20 dark:text-danger-400 text-xs font-semibold">
                    Critical
                  </span>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all cursor-pointer">
                  <div className="w-2 h-2 rounded-full bg-warning-500 mt-2" />
                  <div className="flex-1">
                    <div className="font-medium text-sm mb-1">Complete GRI 305-1</div>
                    <div className="text-xs text-gray-500">Direct emissions</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-full bg-warning-50 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400 text-xs font-semibold">
                    High
                  </span>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all cursor-pointer">
                  <div className="w-2 h-2 rounded-full bg-brand-500 mt-2" />
                  <div className="flex-1">
                    <div className="font-medium text-sm mb-1">Review Board Diversity</div>
                    <div className="text-xs text-gray-500">Governance disclosure</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 text-xs font-semibold">
                    Medium
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-display font-bold mb-6">Quick Stats</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800 hover:shadow-xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/20 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-brand-600" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-success-500" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {companies?.length || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Companies</div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800 hover:shadow-xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-success-100 dark:bg-success-900/20 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-success-600" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-success-500" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {projects?.length || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Active Projects</div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800 hover:shadow-xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-success-100 dark:bg-success-900/20 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-success-600" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-success-500" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  4/6
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Frameworks Ready</div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-800 hover:shadow-xl hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-warning-100 dark:bg-warning-900/20 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-warning-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  3
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Pending Actions</div>
              </div>
            </div>
          </section>

          {companies && companies.length > 0 && (
            <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800">
              <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-xl font-display font-bold">Your Companies</h3>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-800">
                {companies.map((company: any) => (
                  <div key={company.id} className="px-8 py-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all group">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg text-gray-900 dark:text-white">{company.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {company.industry} • {company.country} • {company.company_size}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/companies/${company.id}`}
                        className="flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium group-hover:translate-x-1 transition-transform"
                      >
                        View Details
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects && projects.length > 0 && (
            <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800">
              <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-xl font-display font-bold">Recent Projects</h3>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-800">
                {projects.slice(0, 5).map((project: any) => (
                  <div key={project.id} className="px-8 py-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all group">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/20 flex items-center justify-center">
                          <BarChart3 className="w-6 h-6 text-brand-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{project.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {project.companies?.name} • {(project as any).regional_mode || 'GCC'} • {(project as any).materiality_mode || 'ISSB'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                          project.status === 'completed' 
                            ? 'bg-success-50 text-success-700 dark:bg-success-900/20 dark:text-success-400' :
                          project.status === 'in_progress' 
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400' :
                          'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {project.status === 'in_progress' ? 'In Progress' : project.status}
                        </span>
                        <Link
                          href={`/projects/${project.id}`}
                          className="px-4 py-2 text-sm bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white rounded-xl shadow-lg shadow-brand-500/30 hover:shadow-xl hover:scale-105 transition-all duration-300 font-medium"
                        >
                          Open Project
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
