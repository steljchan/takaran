"use client";

import { useActionState } from "react";
import { simpanToko } from "@/lib/actions/penjual";
import { Input, Label, Notif, Textarea } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";
import { tampilWa } from "@/lib/format";
import type { Toko } from "@/lib/types";

export function FormToko({ toko, urlDasar }: { toko: Toko; urlDasar: string }) {
  const [hasil, aksi] = useActionState(simpanToko, null);
  return (
    <form action={aksi} className="space-y-4">
      {hasil && <Notif ok={hasil.ok}>{hasil.pesan}</Notif>}
      <div>
        <Label htmlFor="nama">Nama toko</Label>
        <Input id="nama" name="nama" required defaultValue={toko.nama} />
      </div>
      <div>
        <Label htmlFor="no_wa" bantuan="Dipakai pelanggan untuk konfirmasi dan bertanya.">Nomor WhatsApp</Label>
        <Input id="no_wa" name="no_wa" inputMode="tel" required defaultValue={tampilWa(toko.no_wa)} />
      </div>
      <div>
        <Label htmlFor="slug" bantuan={`Link toko: ${urlDasar}/toko/...`}>Alamat link toko</Label>
        <Input id="slug" name="slug" required defaultValue={toko.slug} pattern="[a-z0-9-]{3,40}" className="lowercase" />
      </div>
      <div>
        <Label htmlFor="alamat" bantuan="Opsional. Untuk pelanggan yang ambil sendiri.">Alamat pengambilan</Label>
        <Textarea id="alamat" name="alamat" defaultValue={toko.alamat ?? ""} />
      </div>
      <TombolKirim varian="coklat">Simpan pengaturan</TombolKirim>
    </form>
  );
}
