"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalisasiWa } from "@/lib/format";
import type { HasilAksi } from "@/lib/types";

export async function masuk(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const email = String(form.get("email") ?? "").trim();
  const sandi = String(form.get("sandi") ?? "");
  const lanjut = String(form.get("lanjut") ?? "/dashboard");

  if (!email || !sandi) return { ok: false, pesan: "Email dan kata sandi wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: sandi });
  if (error) return { ok: false, pesan: "Email atau kata sandi salah." };

  redirect(lanjut.startsWith("/dashboard") ? lanjut : "/dashboard");
}

export async function daftar(_: HasilAksi, form: FormData): Promise<HasilAksi> {
  const namaToko = String(form.get("nama_toko") ?? "").trim();
  const noWa = normalisasiWa(String(form.get("no_wa") ?? ""));
  const email = String(form.get("email") ?? "").trim();
  const sandi = String(form.get("sandi") ?? "");

  if (namaToko.length < 2) return { ok: false, pesan: "Nama toko minimal 2 huruf." };
  if (!noWa) return { ok: false, pesan: "Nomor WhatsApp belum benar. Contoh: 081234567890" };
  if (sandi.length < 8) return { ok: false, pesan: "Kata sandi minimal 8 karakter." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: sandi,
    // Data ini dipakai trigger database untuk membuat toko secara otomatis.
    options: { data: { nama_toko: namaToko, no_wa: noWa, slug: namaToko } },
  });

  if (error) {
    if (error.message.toLowerCase().includes("registered")) {
      return { ok: false, pesan: "Email ini sudah terdaftar. Silakan masuk." };
    }
    return { ok: false, pesan: "Pendaftaran gagal. Periksa email dan coba lagi." };
  }

  if (!data.session) {
    return { ok: true, pesan: "Pendaftaran berhasil. Cek email Anda untuk konfirmasi, lalu masuk." };
  }
  redirect("/dashboard?pesan=selamat-datang");
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
