import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { targetsService } from '@/lib/modules/targets/service';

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
    const {
      orgId,
      entityId,
      metricName,
      baselineYear,
      baselineValue,
      targetYear,
      targetValue,
      targetType,
    } = body;

    if (!orgId || !metricName || !baselineYear || !targetYear) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const targetId = await targetsService.createTarget({
      orgId,
      entityId,
      metricName,
      baselineYear,
      baselineValue,
      targetYear,
      targetValue,
      targetType: targetType || 'Absolute',
    });

    return NextResponse.json({
      success: true,
      target_id: targetId,
    });
  } catch (error: any) {
    console.error('Error creating target:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
