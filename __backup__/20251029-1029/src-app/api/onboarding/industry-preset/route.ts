import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { onboardingService } from '@/lib/modules/onboarding/service';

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
    const { industry, country } = body;

    if (!industry || !country) {
      return NextResponse.json(
        { error: 'Missing required fields: industry, country' },
        { status: 400 }
      );
    }

    const preset = await onboardingService.getIndustryPreset(industry, country);

    return NextResponse.json({
      success: true,
      preset,
    });
  } catch (error: any) {
    console.error('Error getting industry preset:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
