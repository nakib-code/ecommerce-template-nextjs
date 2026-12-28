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

  const tileTints = [
    "border-indigo-100 bg-indigo-50/70 group-hover:border-indigo-400",
    "border-sky-100 bg-sky-50/70 group-hover:border-sky-400",
    "border-amber-100 bg-amber-50/70 group-hover:border-amber-400",
    "border-emerald-100 bg-emerald-50/70 group-hover:border-emerald-400",
    "border-rose-100 bg-rose-50/70 group-hover:border-rose-400",
    "border-violet-100 bg-violet-50/70 group-hover:border-violet-400",
  ];

  return (
    <section
      aria-label="Shop by Category"
      className="w-full overflow-x-clip bg-background"
    >
      <div className="site-container">
        <div className="mb-3.5 flex items-center justify-between gap-3 sm:mb-4">
          <h2 className="text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-xl">
            Shop by Category
          </h2>
          <Link
            href="/products"
            className="text-xs font-bold text-[#4F46E5] transition hover:text-[#3730A3] sm:text-sm"
          >
            View All →
          </Link>
        </div>

        {/* Mode 1: Horizontal Scrollable Text-Only Pills */}
        {displayMode === "text-only" ? (
          <div className="-mx-4 flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <Link
              href="/products"
              className="shrink-0 snap-start rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#4338CA] sm:text-sm"
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/category/${category.slug}`}
                className="shrink-0 snap-start rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-700 sm:text-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        ) : (
          /* Mode 2: Clean Borderless Category Tiles (No Outer Box) */
          <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:gap-5 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {categories.map((category, index) => {
              const tint =
                tileTints[index % tileTints.length] ??
                "border-indigo-100 bg-indigo-50/70 group-hover:border-indigo-400";
              return (
                <Link
                  key={category._id}
                  href={`/category/${category.slug}`}
                  aria-label={`Shop ${category.name}`}
                  className="group flex w-[76px] shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-[92px]"
                >
                  <div
                    className={`relative flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-xl border p-2 shadow-xs transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md sm:h-[84px] sm:w-[84px] ${tint}`}
                  >
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        sizes="84px"
                        className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-sm font-extrabold text-slate-600">
                        {category.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <span
                    title={category.name}
                    className="line-clamp-1 w-full text-xs font-bold text-slate-800 transition group-hover:text-[#4F46E5] sm:text-[13px]"
                  >
                    {category.name}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
