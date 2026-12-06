import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

interface UtecHeaderProps {
  rightSlot?: ReactNode;
  logoHref?: string;
}

export function UtecHeader({ rightSlot, logoHref = "/" }: UtecHeaderProps) {
  return (
    <header className="relative w-full border-b border-utec-border bg-white">
      {/* Acento diagonal cian institucional característico de UTEC */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 56"
        className="pointer-events-none absolute top-0 left-0 h-11 w-24 sm:h-14 sm:w-28"
        preserveAspectRatio="none"
      >
        <polygon points="0,0 120,0 0,56" fill="#00aeef" />
      </svg>

      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6 sm:h-24 sm:px-10">
        <Link
          href={logoHref}
          className="relative z-10 flex items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan"
          aria-label="Inicio de SIENEP UTEC"
        >
          <Image
            src="/utec-logo.svg"
            alt="UTEC - Universidad Tecnológica"
            width={112}
            height={80}
            priority
            className="h-12 w-auto sm:h-14"
          />
          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-utec-border sm:inline-block"
          />
          <span className="hidden text-sm font-medium tracking-[0.14em] text-black uppercase sm:inline-block">
            SIENEP
          </span>
        </Link>

        {rightSlot ? <div className="relative z-10 flex items-center gap-3">{rightSlot}</div> : null}
      </div>
    </header>
  );
}
