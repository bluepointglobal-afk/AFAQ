import { NextResponse } from "next/server";

export async function GET() {
  const hasUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
  const hasAnon = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasSvc = !!process.env.SUPABASE_SERVICE_ROLE_KEY;

  return NextResponse.json({
    NEXT_PUBLIC_SUPABASE_URL: hasUrl ? "set" : "missing",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: hasAnon ? "set" : "missing",
    SUPABASE_SERVICE_ROLE_KEY: hasSvc ? "set" : "missing",
  });
}
