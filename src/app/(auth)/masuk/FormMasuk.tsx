"use client";

import { useActionState } from "react";
import { masuk } from "@/lib/actions/auth";
import { Input, Label, Notif } from "@/components/ui";
import { InputSandi } from "@/components/ui/InputSandi";
import { TombolKirim } from "@/components/ui/TombolKirim";

export function FormMasuk({ lanjut }: { lanjut: string }) {
  const [hasil, aksi] = useActionState(masuk, null);
  return (
    <form action={aksi} className="space-y-4">
      <input type="hidden" name="lanjut" value={lanjut} />
      {hasil && !hasil.ok && <Notif ok={false}>{hasil.pesan}</Notif>}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@email.com" />
      </div>
      <div>
        <Label htmlFor="sandi">Kata sandi</Label>
        <InputSandi id="sandi" name="sandi" autoComplete="current-password" required />
      </div>
      <TombolKirim lebar teksProses="Masuk...">Masuk</TombolKirim>
    </form>
  );
}
