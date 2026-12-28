import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Toko } from "@/lib/types";

/** Ambil penjual yang sedang login beserta tokonya (di-cache per request). */
export const ambilSesi = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const kolom = "id, slug, nama, no_wa, alamat, hari_buka, batas_hari, batas_jam";
  let { data: toko } = await supabase.from("toko").select(kolom).eq("id", user.id).maybeSingle();

  // Akun tanpa baris toko (misalnya didaftarkan sebelum skema database dipasang):
  // buatkan tokonya otomatis agar tidak terjadi putaran redirect.
  if (!toko) {
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const nama = String(meta.nama_toko ?? "").trim() || "Toko Saya";
    const dasar = nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "toko";
    const slug = `${dasar.length < 3 ? `toko-${dasar}` : dasar}-${user.id.slice(0, 4)}`;
    const noWa = /^62\d{8,14}$/.test(String(meta.no_wa ?? "")) ? String(meta.no_wa) : "6280000000000";

    const { data: baru } = await supabase
      .from("toko")
      .insert({ id: user.id, slug, nama, no_wa: noWa })
      .select(kolom)
      .single();
    if (!baru) redirect("/keluar?galat=akun"); // keluarkan sesi, bukan memutar ke /masuk
    toko = baru;
  }

  return { supabase, user, toko: toko as Toko };
});

/** URL dasar situs, untuk tautan toko dan tautan lacak di pesan WhatsApp. */
export async function urlDasar(): Promise<string> {
  const { headers } = await import("next/headers");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
