import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { dataCollectionService } from '@/lib/modules/data-collection/service';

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
    const { dataPointId } = body;

    if (!dataPointId) {
      return NextResponse.json(
        { error: 'Missing required field: dataPointId' },
        { status: 400 }
      );
    }

    await dataCollectionService.verifyDataPoint(dataPointId, user.id);

    return NextResponse.json({
      success: true,
      message: 'Data point verified',
    });
  } catch (error: any) {
    console.error('Error verifying data point:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
