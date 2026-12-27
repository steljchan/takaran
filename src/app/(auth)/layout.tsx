import { Logo } from "@/components/Logo";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="mb-7">
        <Logo ukuran={44} subjudul="Pre-order UMKM kuliner" />
      </div>
      <div className="w-full max-w-md rounded-3xl border border-coklat-100 bg-white p-6 shadow-kartu sm:p-8">
        {children}
      </div>
    </div>
  );
}
