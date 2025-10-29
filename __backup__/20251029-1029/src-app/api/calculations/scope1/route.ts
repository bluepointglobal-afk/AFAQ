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
    const { entityId, period } = body;

    if (!entityId || !period) {
      return NextResponse.json(
        { error: 'Missing required fields: entityId, period' },
        { status: 400 }
      );
    }

    const emissions = await calculationService.calculateScope1(entityId, period);

    return NextResponse.json({
      success: true,
      emissions,
      unit: 'kgCO2e',
    });
  } catch (error: any) {
    console.error('Error calculating Scope 1:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
