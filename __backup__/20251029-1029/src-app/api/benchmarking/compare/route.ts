import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { benchmarkingService } from '@/lib/modules/benchmarking/service';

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
    const { orgId, industry, region, year } = body;

    if (!orgId || !industry || !region || !year) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const comparisons = await benchmarkingService.calculateBenchmarks({
      orgId,
      industry,
      region,
      year,
    });

    const insights = await benchmarkingService.generateInsights(comparisons);

    return NextResponse.json({
      success: true,
      comparisons,
      insights,
    });
  } catch (error: any) {
    console.error('Error calculating benchmarks:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
