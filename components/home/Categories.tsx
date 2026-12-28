import Image from "next/image";
import Link from "next/link";

import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";
import { getAllCategories } from "@/service/category/category.service";

export default async function Categories() {
  const [rawCategories, displayMode] = await Promise.all([
    getAllCategories(),
    connectDB()
      .then(() =>
        StoreSettings.collection.findOne(
          { key: "store" },
          { projection: { categoryDisplayMode: 1 } }
        )
      )
      .then((doc) =>
        doc?.categoryDisplayMode === "text-only" ? "text-only" : "with-image"
      )
      .catch(() => "with-image" as const),
  ]);

  const categories = rawCategories.map((category) => ({
    _id: String(category._id),
    name: category.name,
    slug: category.slug,
    image: category.image ?? "",
  }));

  if (!categories.length) return null;

  return (
    <section
      aria-label="Shop by Category"
      className="w-full overflow-x-clip bg-background"
    >
      <div className="site-container">
        <div className="mb-3.5 sm:mb-4">
          <h2 className="text-base font-extrabold tracking-tight text-slate-950 sm:text-xl">
            Shop by Category
          </h2>
        </div>

        {/* Mode 1: Horizontal Scrollable Text-Only Pills */}
        {displayMode === "text-only" ? (
          <div className="-mx-4 flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <Link
              href="/products"
              className="shrink-0 snap-start rounded-md bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-600 sm:text-sm"
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/category/${category.slug}`}
                className="shrink-0 snap-start rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-900 sm:text-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        ) : (
          /* Mode 2: Horizontal Scrollable Image-Top + Name-Below Cards */
          <div className="-mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:gap-3.5 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/category/${category.slug}`}
                aria-label={`Shop ${category.name}`}
                className="group flex w-20 shrink-0 snap-start flex-col items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white p-2 text-center transition hover:border-slate-900 hover:shadow-xs sm:w-28 sm:gap-2 sm:p-3"
              >
                <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-slate-100 p-1 sm:h-16 sm:w-16 sm:p-1.5">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="64px"
                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-xs font-bold text-slate-500">
                      {category.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <span
                  title={category.name}
                  className="line-clamp-1 w-full text-[11px] font-bold text-slate-800 group-hover:text-black sm:text-xs"
                >
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
