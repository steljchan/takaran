import { LogoIkon } from "@/components/Logo";

export default function Memuat() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status" aria-label="Memuat">
      <LogoIkon ukuran={48} className="animate-pulse" />
      <p className="text-base font-semibold text-stone-500">Memuat...</p>
    </div>
  );
}
