import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { calculationService } from '@/lib/modules/calculations/service';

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
    const { orgId, entityId, metricName, period } = body;

    if (!orgId || !metricName || !period) {
      return NextResponse.json(
        { error: 'Missing required fields: orgId, metricName, period' },
        { status: 400 }
      );
    }

    const calculation = await calculationService.compute({
      orgId,
      entityId,
      metricName,
      period,
    });

    return NextResponse.json({
      success: true,
      calculation,
    });
  } catch (error: any) {
    console.error('Error running calculation:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
