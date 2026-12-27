import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { StatusPesanan } from "@/lib/types";
import { LABEL_STATUS } from "@/lib/format";

type Varian = "utama" | "coklat" | "garis" | "hantu" | "bahaya";

const gayaVarian: Record<Varian, string> = {
  utama: "bg-tinta text-white hover:bg-black",
  coklat: "bg-coklat-700 text-white hover:bg-coklat-800",
  garis: "border-2 border-tinta bg-white text-tinta hover:bg-coklat-50",
  hantu: "bg-transparent text-tinta hover:bg-coklat-100",
  bahaya: "border-2 border-red-700 bg-white text-red-700 hover:bg-red-50",
};

export function gayaTombol(varian: Varian = "utama", lebar = false) {
  return [
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold",
    "transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    gayaVarian[varian],
    lebar ? "w-full" : "",
  ].join(" ");
}

export function Tombol({
  varian = "utama",
  lebar = false,
  className = "",
  ...props
}: ComponentProps<"button"> & { varian?: Varian; lebar?: boolean }) {
  return <button className={`${gayaTombol(varian, lebar)} ${className}`} {...props} />;
}

export function TombolTautan({
  varian = "utama",
  lebar = false,
  className = "",
  ...props
}: ComponentProps<typeof Link> & { varian?: Varian; lebar?: boolean }) {
  return <Link className={`${gayaTombol(varian, lebar)} ${className}`} {...props} />;
}

export function Kartu({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-coklat-100 bg-white p-4 shadow-kartu sm:p-5 ${className}`}>{children}</div>;
}

export function Label({ htmlFor, children, bantuan }: { htmlFor: string; children: ReactNode; bantuan?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block">
      <span className="text-base font-semibold text-tinta">{children}</span>
      {bantuan && <span className="mt-0.5 block text-sm text-stone-500">{bantuan}</span>}
    </label>
  );
}

const gayaInput =
  "block w-full min-h-12 rounded-xl border-2 border-coklat-200 bg-white px-4 text-base text-tinta " +
  "placeholder:text-stone-400 focus:border-coklat-600 focus:outline-none focus:ring-4 focus:ring-coklat-100";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${gayaInput} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${gayaInput} py-3 ${className}`} rows={3} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${gayaInput} ${className}`} {...props} />;
}

export function Kolom({ children }: { children: ReactNode }) {
  return <div className="space-y-1">{children}</div>;
}

const gayaStatus: Record<StatusPesanan, string> = {
  diterima: "bg-coklat-100 text-coklat-800",
  diproses: "bg-amber-100 text-amber-900",
  siap: "bg-sky-100 text-sky-900",
  selesai: "bg-emerald-100 text-emerald-900",
  dibatalkan: "bg-stone-200 text-stone-700",
};

export function LencanaStatus({ status }: { status: StatusPesanan }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${gayaStatus[status]}`}>
      {LABEL_STATUS[status]}
    </span>
  );
}

export function Notif({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`rounded-xl border-2 px-4 py-3 text-base font-medium ${
        ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"
      }`}
    >
      {children}
    </div>
  );
}

export function Kosong({ judul, keterangan, aksi }: { judul: string; keterangan?: string; aksi?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-coklat-200 bg-coklat-50 px-6 py-10 text-center">
      <p className="text-lg font-bold text-tinta">{judul}</p>
      {keterangan && <p className="mx-auto mt-1 max-w-md text-base text-stone-600">{keterangan}</p>}
      {aksi && <div className="mt-5 flex justify-center">{aksi}</div>}
    </div>
  );
}

export function JudulHalaman({ judul, keterangan, aksi }: { judul: string; keterangan?: string; aksi?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-tinta sm:text-3xl">{judul}</h1>
        {keterangan && <p className="mt-1 text-base text-stone-600">{keterangan}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

export function Peringatan({ children, galat = false }: { children: ReactNode; galat?: boolean }) {
  return (
    <p
      role={galat ? "alert" : "status"}
      className={`mt-1.5 rounded-lg px-3 py-2 text-sm font-medium ${
        galat ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900"
      }`}
    >
      {children}
    </p>
  );
}

export function KotakContoh({ judul = "Contoh pengisian", children }: { judul?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-coklat-200 bg-white px-4 py-3 text-base">
      <p className="mb-1 text-sm font-bold uppercase tracking-wide text-coklat-700">{judul}</p>
      <div className="text-stone-700">{children}</div>
    </div>
  );
}
