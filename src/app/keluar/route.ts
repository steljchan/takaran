import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const tujuan = new URL("/masuk", request.url);
  const galat = request.nextUrl.searchParams.get("galat");
  if (galat) tujuan.searchParams.set("galat", galat);
  return NextResponse.redirect(tujuan);
}
