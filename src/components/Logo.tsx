import Link from "next/link";

export function LogoIkon({ ukuran = 40, className = "" }: { ukuran?: number; className?: string }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Logo Takaran"
      className={className}
    >
      <rect width="48" height="48" rx="12" fill="#653F25" />
      <path d="M10 21h28a14 14 0 0 1-28 0Z" fill="#FAF6F1" />
      <path d="M15 26.5h5M15 31h8" stroke="#653F25" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 14.5h14" stroke="#E4CFB6" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="24" cy="10" r="2.2" fill="#E4CFB6" />
    </svg>
  );
}

export function Logo({
  href = "/",
  ukuran = 36,
  terang = false,
  subjudul,
}: {
  href?: string;
  ukuran?: number;
  terang?: boolean;
  subjudul?: string;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Takaran - beranda">
      <LogoIkon ukuran={ukuran} />
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-extrabold tracking-tight ${terang ? "text-white" : "text-tinta"}`}>
          Takaran
        </span>
        {subjudul && (
          <span className={`mt-1 text-xs font-medium ${terang ? "text-coklat-200" : "text-coklat-600"}`}>
            {subjudul}
          </span>
        )}
      </span>
    </Link>
  );
}
