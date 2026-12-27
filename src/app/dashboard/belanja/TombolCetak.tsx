"use client";

import { Printer } from "lucide-react";
import { gayaTombol } from "@/components/ui";

export function TombolCetak() {
  return (
    <button type="button" onClick={() => window.print()} className={gayaTombol("garis")}>
      <Printer className="h-5 w-5" aria-hidden /> Cetak
    </button>
  );
}
