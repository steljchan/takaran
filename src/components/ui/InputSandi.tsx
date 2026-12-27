"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./index";

export function InputSandi({ className = "", ...props }: Omit<ComponentProps<"input">, "type">) {
  const [lihat, setLihat] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={lihat ? "text" : "password"} className={`pr-14 ${className}`} />
      <button
        type="button"
        onClick={() => setLihat((v) => !v)}
        aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={lihat}
        className="absolute inset-y-0 right-1 my-auto inline-flex h-11 w-11 items-center justify-center rounded-lg text-stone-500 hover:bg-coklat-50 hover:text-tinta focus:outline-none focus-visible:ring-4 focus-visible:ring-coklat-100"
      >
        {lihat ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
      </button>
    </div>
  );
}
