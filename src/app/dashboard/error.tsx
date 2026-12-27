"use client";

import { Tombol } from "@/components/ui";

export default function GalatDashboard({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-extrabold">Ada yang tidak beres</h1>
      <p className="mt-2 text-base text-stone-600">Periksa koneksi internet, lalu coba lagi.</p>
      <Tombol className="mt-6" onClick={reset}>Coba lagi</Tombol>
    </div>
  );
}
