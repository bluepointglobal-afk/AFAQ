import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify project ownership
    const { data: project } = await supabase
      .from('projects')
      .select('id, companies!inner(user_id, country)')
      .eq('id', params.projectId)
      .eq('companies.user_id', user.id)
      .single()

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Get metrics for this project grouped by category
    const { data: metrics, error: metricsError } = await supabase
      .from('structured_metrics' as any)
      .select('category, subcategory, verification_status')
      .eq('project_id', params.projectId)

    if (metricsError) {
      console.error('Error fetching metrics:', metricsError)
      return NextResponse.json({ 
        error: 'Failed to load metrics data',
        details: metricsError.message 
      }, { status: 500 })
    }

    const metricsArray = (metrics || []) as Array<{
      category: string
      subcategory: string
      verification_status: string
    }>

    // If no metrics, return empty frameworks
    if (metricsArray.length === 0) {
      return NextResponse.json({ frameworks: [] })
    }

    // Categorize metrics by framework requirements
    const emissionsMetrics = metricsArray.filter(m => m.category === 'emissions')
    const energyMetrics = metricsArray.filter(m => m.category === 'energy')
    const waterMetrics = metricsArray.filter(m => m.category === 'water')
    const wasteMetrics = metricsArray.filter(m => m.category === 'waste')
    const socialMetrics = metricsArray.filter(m => m.category === 'social')
    const governanceMetrics = metricsArray.filter(m => m.category === 'governance')
    
    // Count by subcategory for detailed tracking
    const scope1Metrics = emissionsMetrics.filter(m => m.subcategory === 'scope1')
    const scope2Metrics = emissionsMetrics.filter(m => m.subcategory === 'scope2')
    const scope3Metrics = emissionsMetrics.filter(m => m.subcategory === 'scope3')

    // ISSB S1: General Requirements (14 core disclosures)
    // Requires: governance (4), strategy (4), risk management (3), metrics & targets (3)
    const s1Requirements = 42
    const s1MetricCount = governanceMetrics.length + socialMetrics.length
    const s1Completed = Math.min(s1MetricCount, Math.floor(s1Requirements * 0.3))
    const s1InProgress = Math.min(
      metricsArray.length > 0 ? Math.floor(s1Requirements * 0.2) : 0,
      s1Requirements - s1Completed
    )
    
    // ISSB S2: Climate Disclosures (requires Scope 1, 2, and category 3 emissions)
    // Core: emissions (6), targets (4), scenarios (3), other climate metrics (6)
    const s2Requirements = 38
    const hasScope1 = scope1Metrics.length > 0
    const hasScope2 = scope2Metrics.length > 0
    const hasScope3 = scope3Metrics.length > 0
    const hasEnergy = energyMetrics.length > 0
    
    let s2Completed = 0
    if (hasScope1) s2Completed += 6
    if (hasScope2) s2Completed += 6  
    if (hasScope3) s2Completed += 3
    if (hasEnergy) s2Completed += 3
    s2Completed = Math.min(s2Completed, s2Requirements)
    
    const s2InProgress = Math.min(
      (emissionsMetrics.length > 0 || energyMetrics.length > 0) ? Math.floor(s2Requirements * 0.25) : 0,
      s2Requirements - s2Completed
    )
    
    // GRI: Universal Standards (requires diverse ESG metrics across E, S, G)
    const griRequirements = 33
    const environmentalCount = emissionsMetrics.length + energyMetrics.length + waterMetrics.length + wasteMetrics.length
    const griCompleted = Math.min(
      Math.floor(environmentalCount * 0.4) + Math.floor(socialMetrics.length * 0.3) + Math.floor(governanceMetrics.length * 0.3),
      griRequirements
    )
    const griInProgress = Math.min(
      metricsArray.length > 5 ? Math.floor(griRequirements * 0.2) : 0,
      griRequirements - griCompleted
    )

    const frameworks = [
      {
        project_id: params.projectId,
        framework_code: 'ISSB_S1',
        framework_name: 'ISSB S1 - General Requirements',
        compliance_type: 'mandatory',
        total_requirements: s1Requirements,
        completed_requirements: s1Completed,
        in_progress_requirements: s1InProgress,
        not_started_requirements: s1Requirements - s1Completed - s1InProgress,
        compliance_percentage: Math.round((s1Completed / s1Requirements) * 100),
      },
      {
        project_id: params.projectId,
        framework_code: 'ISSB_S2',
        framework_name: 'ISSB S2 - Climate-related Disclosures',
        compliance_type: 'mandatory',
        total_requirements: s2Requirements,
        completed_requirements: s2Completed,
        in_progress_requirements: s2InProgress,
        not_started_requirements: s2Requirements - s2Completed - s2InProgress,
        compliance_percentage: Math.round((s2Completed / s2Requirements) * 100),
      },
      {
        project_id: params.projectId,
        framework_code: 'GRI',
        framework_name: 'GRI Universal Standards',
        compliance_type: 'voluntary',
        total_requirements: griRequirements,
        completed_requirements: griCompleted,
        in_progress_requirements: griInProgress,
        not_started_requirements: griRequirements - griCompleted - griInProgress,
        compliance_percentage: Math.round((griCompleted / griRequirements) * 100),
      },
    ]

    // Update compliance status in database
    for (const framework of frameworks) {
      const { error: upsertError } = await supabase
        .from('compliance_status' as any)
        .upsert(framework, { onConflict: 'project_id,framework_code' })
      
      if (upsertError) {
        console.error('Upsert error:', upsertError)
        return NextResponse.json({ 
          error: 'Failed to update compliance status',
          details: upsertError.message 
        }, { status: 500 })
      }
    }

    // Transform to expected format
    const responseData = frameworks.map((f: any) => ({
      framework: f.framework_name,
      totalRequirements: f.total_requirements,
      completed: f.completed_requirements,
      inProgress: f.in_progress_requirements,
      notStarted: f.not_started_requirements,
      percentage: f.compliance_percentage,
    }))

    return NextResponse.json({ frameworks: responseData })
  } catch (error: any) {
    console.error('Compliance API error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to load compliance data' },
      { status: 500 }
    )
  }
}
