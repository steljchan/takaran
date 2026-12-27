"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { gayaTombol } from "./index";

type Varian = "utama" | "coklat" | "garis" | "hantu" | "bahaya";

export function TombolKirim({
  children,
  teksProses = "Menyimpan...",
  varian = "utama",
  lebar = false,
  className = "",
  disabled,
  ...props
}: ComponentProps<"button"> & { teksProses?: string; varian?: Varian; lebar?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      {...props}
      type="submit"
      disabled={pending || disabled}
      className={`${gayaTombol(varian, lebar)} ${className}`}
    >
      {pending ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> {teksProses}
        </>
      ) : (
        children
      )}
    </button>
  );
}
