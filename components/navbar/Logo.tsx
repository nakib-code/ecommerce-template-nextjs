import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  siteName?: string;
  logoUrl?: string;
}

export default function Logo({
  siteName = "NAKIVO",
  logoUrl = "",
}: LogoProps) {
  const displayName = siteName.trim() || "NAKIVO";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <Link
      href="/"
      aria-label={displayName}
      className="inline-flex items-center select-none"
    >
      {logoUrl ? (
        <div className="relative h-9 w-24 shrink-0 overflow-hidden sm:h-10 sm:w-28">
          <Image
            src={logoUrl}
            alt={displayName}
            fill
            sizes="112px"
            className="object-contain object-left"
          />
        </div>
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-base font-extrabold text-white transition hover:bg-indigo-600 sm:h-10 sm:w-10 sm:text-lg">
          {initial}
        </div>
      )}
    </Link>
  );
}
