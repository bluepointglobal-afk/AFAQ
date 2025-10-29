import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { company_name, industry, country, company_type, company_size } = body;

    if (!company_name || !industry || !country) {
      return NextResponse.json(
        { error: 'Missing required fields: company_name, industry, country' },
        { status: 400 }
      );
    }

    // Create company record
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({
        user_id: user.id,
        name: company_name,
        industry,
        country,
        company_size: (company_size || 'SME') as 'SME' | 'Medium' | 'Large' | 'Listed',
        settings: { company_type: company_type || 'Private' } as any,
      })
      .select()
      .single();

    if (companyError) {
      throw new Error(`Failed to create company: ${companyError.message}`);
    }

    // Create default project
    // Note: materiality_mode and assurance_intent may not be in types yet
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        company_id: company.id,
        name: `${company_name} ESG Reporting`,
        status: 'draft',
      } as any)
      .select()
      .single();

    if (projectError) {
      throw new Error(`Failed to create project: ${projectError.message}`);
    }

    return NextResponse.json({
      success: true,
      company_id: company.id,
      project_id: project.id,
    });
  } catch (error: any) {
    console.error('Error starting onboarding:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
