import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "next",
    router: "app (src/app/api)",
  });
}
