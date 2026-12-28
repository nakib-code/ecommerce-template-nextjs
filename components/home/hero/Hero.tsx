import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import HeroCarousel from "./HeroCarousel";
import type { HeroBanner } from "@/types/hero.types";

export type HeroTemplateType = "carousel" | "split" | "bento";

interface Props {
  banners: HeroBanner[];
  template?: HeroTemplateType;
}

export default function Hero({ banners, template = "carousel" }: Props) {
  // Fallback hero when no banners are uploaded yet
  if (banners.length === 0) {
    return (
      <section className="relative w-full overflow-hidden bg-[#0F172A] text-white">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:flex-row lg:items-center lg:px-10 lg:py-24">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">
              Fast Cash on Delivery Across Bangladesh
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Modern Shopping,{" "}
              <span className="text-indigo-400">Simplified.</span>
            </h1>

            <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Discover curated essentials, flash deals, and combo bundles with
              instant checkout and nationwide delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-200"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/combo"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Explore Combo Offers
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Template 2: Split Modern (Left Copy + CTA, Right Sharp Image)
  if (template === "split") {
    const primary = banners[0]!;
    return (
      <section className="w-full border-b border-slate-200/70 bg-white">
        <div className="mx-auto grid max-w-[1600px] items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-10 lg:py-14">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-block rounded-md bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
              New Collection
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              {primary.primaryButtonText || "Shop The Latest Arrivals"}
            </h1>
            <p className="text-sm leading-6 text-slate-600 sm:text-base">
              Curated quality products delivered fast to your doorstep with easy Cash on Delivery.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={primary.primaryButtonLink || "/products"}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F172A] px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-600"
              >
                {primary.primaryButtonText || "Shop Now"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {primary.secondaryButtonText && (
                <Link
                  href={primary.secondaryButtonLink || "/combo"}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-900"
                >
                  {primary.secondaryButtonText}
                </Link>
              )}
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:col-span-7">
            <Image
              src={primary.image}
              alt="Featured collection"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    );
  }

  // Template 3: Bento Grid (8-col Slider + 4-col Stacked Side Cards)
  if (template === "bento") {
    const primary = banners[0]!;
    const sideTop = banners[1] ?? primary;
    const sideBottom = banners[2] ?? primary;

    return (
      <section className="w-full py-4 sm:py-6">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="overflow-hidden rounded-lg lg:col-span-8">
            <HeroCarousel banners={banners} />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
            <Link
              href={sideTop.primaryButtonLink || "/products"}
              className="group relative flex min-h-[160px] items-end overflow-hidden rounded-lg border border-slate-200 bg-slate-900 p-4 text-white lg:min-h-0"
            >
              <Image
                src={sideTop.image}
                alt={sideTop.primaryButtonText || "Featured offer"}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="relative z-10">
                <p className="text-sm font-bold sm:text-base">
                  {sideTop.primaryButtonText || "Shop Featured"}
                </p>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/80">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>

            <Link
              href={sideBottom.secondaryButtonLink || "/combo"}
              className="group relative flex min-h-[160px] items-end overflow-hidden rounded-lg border border-slate-200 bg-slate-900 p-4 text-white lg:min-h-0"
            >
              <Image
                src={sideBottom.image}
                alt={sideBottom.secondaryButtonText || "Combo offer"}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="relative z-10">
                <p className="text-sm font-bold sm:text-base">
                  {sideBottom.secondaryButtonText || "Combo Bundles"}
                </p>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/80">
                  View Deals <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Template 1 (Default): Full-Width Carousel
  return (
    <section className="relative w-full overflow-hidden">
      <HeroCarousel banners={banners} />
    </section>
  );
}
