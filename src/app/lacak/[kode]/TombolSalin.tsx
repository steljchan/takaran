"use client";

import { useState, type ReactNode } from "react";
import { gayaTombol } from "@/components/ui";

export function TombolSalin({ teks, children }: { teks: string; children: ReactNode }) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <button
      type="button"
      className={gayaTombol("garis")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(teks);
          setTersalin(true);
          setTimeout(() => setTersalin(false), 2000);
        } catch {
        }
      }}
    >
      {tersalin ? "Tersalin!" : children}
    </button>
  );
}
