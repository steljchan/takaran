"use client";

import { useActionState } from "react";
import { daftar } from "@/lib/actions/auth";
import { Input, Label, Notif } from "@/components/ui";
import { InputSandi } from "@/components/ui/InputSandi";
import { TombolKirim } from "@/components/ui/TombolKirim";

export function FormDaftar() {
  const [hasil, aksi] = useActionState(daftar, null);
  if (hasil?.ok) return <Notif ok>{hasil.pesan}</Notif>;
  return (
    <form action={aksi} className="space-y-4">
      {hasil && <Notif ok={false}>{hasil.pesan}</Notif>}
      <div>
        <Label htmlFor="nama_toko" bantuan="Akan tampil di halaman pesanan pelanggan.">Nama toko</Label>
        <Input id="nama_toko" name="nama_toko" required placeholder="Contoh: Dapur Bu Ani" />
      </div>
      <div>
        <Label htmlFor="no_wa" bantuan="Pelanggan menghubungi Anda lewat nomor ini.">Nomor WhatsApp</Label>
        <Input id="no_wa" name="no_wa" inputMode="tel" required placeholder="081234567890" />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <Label htmlFor="sandi" bantuan="Minimal 8 karakter.">Kata sandi</Label>
        <InputSandi id="sandi" name="sandi" autoComplete="new-password" minLength={8} required />
      </div>
      <TombolKirim lebar varian="coklat" teksProses="Membuat toko...">Buat toko</TombolKirim>
    </form>
  );
}
