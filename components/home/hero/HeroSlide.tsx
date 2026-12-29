"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import {
  DEFAULT_PRIMARY_BUTTON_LINK,
  DEFAULT_PRIMARY_BUTTON_TEXT,
  DEFAULT_SECONDARY_BUTTON_LINK,
  DEFAULT_SECONDARY_BUTTON_TEXT,
} from "@/lib/hero";
import type { HeroBanner } from "@/types/hero.types";

interface Props {
  banner: HeroBanner;
  priority?: boolean;
  hasMultiple?: boolean;
}

export default function HeroSlide({
  banner,
  priority = false,
  hasMultiple = false,
}: Props) {
  const primaryHref =
    banner.primaryButtonLink?.trim() || DEFAULT_PRIMARY_BUTTON_LINK;
  const primaryLabel =
    banner.primaryButtonText?.trim() || DEFAULT_PRIMARY_BUTTON_TEXT;
  const secondaryHref =
    banner.secondaryButtonLink?.trim() || DEFAULT_SECONDARY_BUTTON_LINK;
  const secondaryLabel =
    banner.secondaryButtonText?.trim() || DEFAULT_SECONDARY_BUTTON_TEXT;

  return (
    <section
      aria-label="Hero banner"
      className="
        relative
        aspect-[16/9]
        w-full
        max-h-[580px]
        overflow-hidden
        sm:aspect-[21/9]
        lg:aspect-[21/8]
      "
    >
      {/* ================= BACKGROUND IMAGE ================= */}
      {banner.image ? (
        <Image
          src={banner.image}
          alt="Promotional hero banner"
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950" />
      )}

      {/* ================= SUBTLE BOTTOM SCRIM FOR BUTTON LEGIBILITY ================= */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-0
          bottom-0
          h-2/5
          bg-gradient-to-t
          from-black/55
          via-black/15
          to-transparent
        "
      />

      {/* ================= TWO ACTION BUTTONS AT THE BOTTOM ================= */}
      <div
        className={`
          relative
          z-10
          mx-auto
          flex
          h-full
          max-w-7xl
          items-end
          justify-center
          px-4
          sm:px-6
          lg:px-8
          ${
            hasMultiple
              ? "pb-9 sm:pb-12 md:pb-14"
              : "pb-5 sm:pb-8 md:pb-10"
          }
        `}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          {/* Button 1 (Primary — Crisp White on Dark Hero) */}
          <Link
            href={primaryHref}
            className="
              inline-flex
              min-h-[42px]
              items-center
              justify-center
              rounded-lg
              bg-white
              px-5
              py-2.5
              text-sm
              font-bold
              text-[#0F172A]
              shadow-lg
              shadow-black/25
              transition
              hover:bg-slate-100
              active:scale-[0.98]
              sm:min-h-[46px]
              sm:px-6
              sm:py-2.5
              md:px-8
              md:py-3
              md:text-base
            "
          >
            {primaryLabel}

            <ArrowRight
              className="
                ml-2
                h-4
                w-4
                md:h-5
                md:w-5
              "
            />
          </Link>

          {/* Button 2 (Secondary) */}
          <Link
            href={secondaryHref}
            className="
              inline-flex
              min-h-[42px]
              items-center
              justify-center
              rounded-lg
              border
              border-white/65
              bg-white/15
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              backdrop-blur-md
              transition
              hover:bg-white
              hover:text-[#0F172A]
              active:scale-[0.98]
              sm:min-h-[46px]
              sm:px-6
              sm:py-2.5
              md:px-8
              md:py-3
              md:text-base
            "
          >
            {secondaryLabel}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
