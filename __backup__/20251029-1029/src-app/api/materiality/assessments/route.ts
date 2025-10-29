import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { materialityService } from '@/lib/modules/materiality/service';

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
    const { orgId, year, approach, topics, threshold } = body;

    if (!orgId || !year || !approach || !topics) {
      return NextResponse.json(
        { error: 'Missing required fields: orgId, year, approach, topics' },
        { status: 400 }
      );
    }

    const assessmentId = await materialityService.createAssessment({
      orgId,
      year,
      approach,
      topics,
      threshold,
    });

    return NextResponse.json({
      success: true,
      assessment_id: assessmentId,
    });
  } catch (error: any) {
    console.error('Error creating materiality assessment:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
