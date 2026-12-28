import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import { IProduct } from "@/types";

interface Props {
  products: IProduct[];
}

export default function FeaturedProducts({ products }: Props) {
  return (
    <section
      id="featured-products"
      aria-labelledby="featured-products-heading"
      className="w-full py-2 sm:py-4"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Minimalist Section Header */}
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Curated Picks
            </p>
            <h2
              id="featured-products-heading"
              className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl lg:text-3xl"
            >
              Featured Products
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-black hover:bg-black hover:text-white sm:text-sm"
          >
            Shop All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10">
            <div className="max-w-sm text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-xs">
                <Sparkles className="h-5 w-5 text-slate-500" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No featured products yet
              </h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Mark products as featured in the admin dashboard to showcase them here.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
