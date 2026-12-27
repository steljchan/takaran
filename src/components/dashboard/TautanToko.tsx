"use client";

import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { gayaTombol } from "@/components/ui";

export function TautanToko({ url, namaToko }: { url: string; namaToko: string }) {
  const [tersalin, setTersalin] = useState(false);
  const ajakan = `Open PO ${namaToko}! Pesan lewat link ini ya, tanggal yang kuotanya penuh otomatis tertutup:\n${url}`;
  return (
    <div className="rounded-2xl bg-tinta p-5 text-white">
      <p className="text-sm text-coklat-200">Link toko untuk pelanggan</p>
      <p className="mt-1 break-all text-base font-bold sm:text-lg">{url}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className={`${gayaTombol("garis")} border-white bg-white`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setTersalin(true);
              setTimeout(() => setTersalin(false), 2000);
            } catch {
              /* abaikan */
            }
          }}
        >
          <Copy className="h-5 w-5" aria-hidden /> {tersalin ? "Tersalin!" : "Salin link"}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(ajakan)}`} target="_blank" rel="noopener noreferrer" className={gayaTombol("coklat")}>
          <MessageCircle className="h-5 w-5" aria-hidden /> Bagikan ke WhatsApp
        </a>
      </div>
    </div>
  );
}
