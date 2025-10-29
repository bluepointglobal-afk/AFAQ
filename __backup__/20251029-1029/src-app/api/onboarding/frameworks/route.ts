import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { onboardingService } from '@/lib/modules/onboarding/service';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const industry = searchParams.get('industry');
    const country = searchParams.get('country');
    const company_type = searchParams.get('company_type');
    const company_size = searchParams.get('company_size');

    if (!industry || !country) {
      return NextResponse.json(
        { error: 'Missing required parameters: industry, country' },
        { status: 400 }
      );
    }

    const frameworks = await onboardingService.determineApplicableFrameworks({
      industry,
      country,
      company_type: company_type as string | undefined,
      company_size: company_size as string | undefined,
    });

    return NextResponse.json({
      success: true,
      frameworks,
    });
  } catch (error: any) {
    console.error('Error determining frameworks:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
