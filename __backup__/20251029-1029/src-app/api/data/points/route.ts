import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
    const orgId = searchParams.get('orgId');
    const verified = searchParams.get('verified');

    if (!orgId) {
      return NextResponse.json(
        { error: 'Missing required parameter: orgId' },
        { status: 400 }
      );
    }

    let query = supabase
      .from('data_points')
      .select('*')
      .eq('org_id', orgId)
      .order('created_at', { ascending: false });

    if (verified !== null) {
      query = query.eq('verified', verified === 'true');
    }

    const { data: dataPoints, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch data points: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      data_points: dataPoints || [],
    });
  } catch (error: any) {
    console.error('Error fetching data points:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
