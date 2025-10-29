import { NextRequest, NextResponse } from 'next/server';
import { calculationService } from '@/lib/modules/calculations/service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { entityId, method, period } = body;

    if (!entityId || !method || !period) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: entityId, method, period' },
        { status: 400 }
      );
    }

    let emissions: number;

    if (method === 'location') {
      emissions = await calculationService.calculateScope2Location(entityId, period);
    } else if (method === 'market') {
      emissions = await calculationService.calculateScope2Market(entityId, period);
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid method. Use "location" or "market"' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      emissions,
      unit: 'kgCO2e',
      method,
    });
  } catch (error: any) {
    console.error('Scope 2 calculation error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
