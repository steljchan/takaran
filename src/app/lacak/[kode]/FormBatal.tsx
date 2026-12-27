"use client";

import { useActionState, useState } from "react";
import { XCircle } from "lucide-react";
import { batalkanPesanan } from "@/lib/actions/publik";
import { Input, Label, Notif, Textarea, gayaTombol } from "@/components/ui";
import { TombolKirim } from "@/components/ui/TombolKirim";

export function FormBatal({ kode }: { kode: string }) {
  const [hasil, aksi] = useActionState(batalkanPesanan, null);
  const [buka, setBuka] = useState(false);

  if (!buka) {
    return (
      <button type="button" onClick={() => setBuka(true)} className={`${gayaTombol("bahaya")} w-full`}>
        <XCircle className="h-5 w-5" aria-hidden /> Batalkan pesanan
      </button>
    );
  }

  return (
    <form action={aksi} className="space-y-4">
      <input type="hidden" name="kode" value={kode} />
      {hasil && !hasil.ok && <Notif ok={false}>{hasil.pesan}</Notif>}
      <div>
        <Label htmlFor="digit" bantuan="Untuk memastikan yang membatalkan adalah pemesan.">4 digit terakhir nomor WhatsApp Anda</Label>
        <Input id="digit" name="digit" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" required placeholder="1234" className="max-w-[10rem] text-center text-xl tracking-[0.3em]" />
      </div>
      <div>
        <Label htmlFor="alasan" bantuan="Opsional. Akan dibaca penjual.">Alasan pembatalan</Label>
        <Textarea id="alasan" name="alasan" maxLength={300} placeholder="Contoh: acara diundur" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <TombolKirim varian="bahaya" teksProses="Membatalkan...">Ya, batalkan pesanan</TombolKirim>
        <button type="button" onClick={() => setBuka(false)} className={gayaTombol("hantu")}>Tidak jadi</button>
      </div>
    </form>
  );
}
