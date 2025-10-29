import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

async function getCompanyIdForUser(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('companies')
    .select('id')
    .eq('user_id', userId)
    .single();
  
  if (error) return { companyId: null, error };
  return { companyId: data?.id ?? null, error: null };
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userId, name, fiscalYear } = body || {};

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      return NextResponse.json(
        { error: "Missing SUPABASE env vars on the server" },
        { status: 500 },
      );
    }

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    // 1) Find the caller's company_id
    const { companyId, error: profErr } = await getCompanyIdForUser(userId);
    if (profErr) {
      return NextResponse.json(
        { error: `Company lookup failed: ${profErr.message}` },
        { status: 400 },
      );
    }
    if (!companyId) {
      return NextResponse.json(
        { error: "Company not found. Please complete onboarding first." },
        { status: 403 },
      );
    }

    // 2) Insert the project with company_id and reporting period
    const year = fiscalYear ?? new Date().getFullYear();
    const { data, error } = await supabaseAdmin
      .from("projects")
      .insert({
        company_id: companyId,
        name: name ?? `FY${year} Report`,
        period_start: `${year}-01-01`,
        period_end: `${year}-12-31`,
        status: "draft",
        reporting_frameworks: ["ISSB-S1", "ISSB-S2"],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, project: data }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "unknown" },
      { status: 500 },
    );
  }
}
