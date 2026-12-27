import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifikasi")
    .update({ dibaca: true })
    .eq("id", id)
    .select("pesanan_id")
    .maybeSingle();

  const tujuan = data?.pesanan_id ? `/dashboard/pesanan/${data.pesanan_id}` : "/dashboard/notifikasi";
  return NextResponse.redirect(new URL(tujuan, request.url));
}
