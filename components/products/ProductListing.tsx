"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import { getActiveFlashSalePricing } from "@/lib/flash-sale";
import { trackSearch, trackViewItemList } from "@/lib/marketing/tracker";
import { useLanguage } from "@/providers/LanguageProvider";
import { useCartHydrated } from "@/store/useCartStore";

import ProductCard from "./ProductCard";
import { IProduct } from "@/types";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

interface ProductListingProps {
  products: IProduct[];
  initialSearch: string;
  initialCategory: string;
  initialSort?: string;
  pagination?: {
    page: number;
    total: number;
    totalPages: number;
  };
}

type SortOption =
  | "default"
  | "newest"
  | "deals"
  | "price-low"
  | "price-high"
  | "name";

function normalizeSort(value?: string): SortOption {
  switch (value) {
    case "newest":
    case "deals":
    case "price-low":
    case "price-high":
    case "name":
      return value;
    default:
      return "default";
  }
}

export default function ProductListing({
  products,
  initialSearch,
  initialCategory,
  initialSort = "default",
  pagination,
}: ProductListingProps) {
  const currentPage = pagination?.page ?? 1;
  const totalProducts = pagination?.total ?? products.length;
  const totalPages = pagination?.totalPages ?? 1;
  const router = useRouter();
  const [isFiltering, startFilterTransition] = useTransition();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const filterRef = useRef<HTMLDivElement>(null);
  const hydrated = useCartHydrated();

  const normalizedInitialCategory =
    initialCategory && initialCategory !== "all" ? initialCategory : "all";
  const normalizedInitialSort = normalizeSort(initialSort);

  const [search, setSearch] = useState(initialSearch);

  const [selectedCategory, setSelectedCategory] = useState(
    normalizedInitialCategory,
  );

  const [sort, setSort] = useState<SortOption>(normalizedInitialSort);

  const [prevInitial, setPrevInitial] = useState({
    search: initialSearch,
    category: normalizedInitialCategory,
    sort: normalizedInitialSort,
  });

  if (
    prevInitial.search !== initialSearch ||
    prevInitial.category !== normalizedInitialCategory ||
    prevInitial.sort !== normalizedInitialSort
  ) {
    setPrevInitial({
      search: initialSearch,
      category: normalizedInitialCategory,
      sort: normalizedInitialSort,
    });
    if (prevInitial.search !== initialSearch) {
      setSearch(initialSearch);
    }
    if (prevInitial.category !== normalizedInitialCategory) {
      setSelectedCategory(normalizedInitialCategory);
    }
    if (prevInitial.sort !== normalizedInitialSort) {
      setSort(normalizedInitialSort);
    }
  }

  const [categories, setCategories] = useState<Category[]>([]);

  const [categoryLoading, setCategoryLoading] = useState(true);

  const [filterOpen, setFilterOpen] = useState(false);

  // =========================================
  // FETCH CATEGORIES
  // =========================================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);

        const response = await fetch("/api/categories", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch categories");
        }

        setCategories(Array.isArray(result.data) ? result.data : []);
      } catch (error) {
        console.error("Fetch Categories Error:", error);
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // =========================================
  // CLOSE FILTER WHEN CLICKING OUTSIDE
  // =========================================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // =========================================
  // UPDATE URL (preserves sort & avoids clobbering external navigation)
  // =========================================

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams();

      const trimmedSearch = search.trim();

      if (trimmedSearch) {
        params.set("search", trimmedSearch);
      }

      if (selectedCategory && selectedCategory !== "all") {
        params.set("category", selectedCategory);
      }

      if (sort && sort !== "default") {
        params.set("sort", sort);
      }

      const filtersUnchanged =
        trimmedSearch === initialSearch.trim() &&
        selectedCategory === normalizedInitialCategory &&
        sort === normalizedInitialSort;

      if (filtersUnchanged && currentPage > 1) {
        params.set("page", String(currentPage));
      }

      const query = params.toString();

      const nextUrl = query ? `/products?${query}` : "/products";

      const currentUrl = window.location.pathname + window.location.search;

      if (currentUrl !== nextUrl) {
        startFilterTransition(() => {
          router.push(nextUrl);
        });
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
    };
  }, [
    search,
    selectedCategory,
    sort,
    router,
    initialSearch,
    normalizedInitialCategory,
    normalizedInitialSort,
    currentPage,
  ]);

  const navigateToPage = (targetPage: number) => {
    const params = new URLSearchParams();
    const trimmedSearch = search.trim();
    if (trimmedSearch) params.set("search", trimmedSearch);
    if (selectedCategory && selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }
    if (sort && sort !== "default") params.set("sort", sort);
    if (targetPage > 1) params.set("page", String(targetPage));

    const query = params.toString();
    startFilterTransition(() => {
      router.push(query ? `/products?${query}` : "/products");
    });
  };

  // =========================================
  // SORT
  // =========================================

  const sortedProducts = useMemo(() => {
    const result = [...products];
    const getEffectivePrice = (product: IProduct) =>
      hydrated
        ? getActiveFlashSalePricing(product).effectivePrice
        : Number(product.price) || 0;

    switch (sort) {
      case "price-low":
        return result.sort(
          (a, b) => getEffectivePrice(a) - getEffectivePrice(b),
        );

      case "price-high":
        return result.sort(
          (a, b) => getEffectivePrice(b) - getEffectivePrice(a),
        );

      case "name":
        return result.sort((a, b) => a.title.localeCompare(b.title));

      default:
        return result;
    }
  }, [products, sort, hydrated]);

  // =========================================
  // SELECTED CATEGORY NAME
  // =========================================

  const selectedCategoryName =
    selectedCategory === "all"
      ? "All Products"
      : categories.find((category) => category.name === selectedCategory)
          ?.name || selectedCategory;

  const lastTrackedListRef = useRef<string>("");
  const lastTrackedSearchRef = useRef<string>("");

  useEffect(() => {
    if (!hydrated || sortedProducts.length === 0) return;

    const listKey = `${selectedCategoryName}:${sortedProducts
      .slice(0, 12)
      .map((p) => p._id)
      .join(",")}`;

    if (lastTrackedListRef.current === listKey) return;
    lastTrackedListRef.current = listKey;

    trackViewItemList(
      selectedCategoryName,
      sortedProducts.slice(0, 24).map((product, index) => ({
        item_id: String(product._id || ""),
        item_name: product.title,
        item_category: product.category,
        price: getActiveFlashSalePricing(product).effectivePrice,
        quantity: 1,
        index,
      }))
    );
  }, [hydrated, selectedCategoryName, sortedProducts]);

  useEffect(() => {
    const trimmed = initialSearch.trim();
    if (!hydrated || !trimmed || lastTrackedSearchRef.current === trimmed) {
      return;
    }
    lastTrackedSearchRef.current = trimmed;
    trackSearch(trimmed);
  }, [hydrated, initialSearch]);

  // =========================================
  // FILTER COUNT
  // =========================================

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) + (sort !== "default" ? 1 : 0);

  const hasFilters =
    Boolean(search.trim()) || selectedCategory !== "all" || sort !== "default";

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSort("default");
    setFilterOpen(false);
  };

  // =========================================
  // UI
  // =========================================

  return (
    <div className="space-y-5 py-4 sm:py-6">
      {/* =====================================
          COMPACT HEADER + SEARCH + FILTER BAR
      ===================================== */}

      <section className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Title + Count */}
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl">
              {selectedCategory === "all"
                ? isBn
                  ? "সব প্রোডাক্ট"
                  : "All Products"
                : selectedCategoryName}
            </h1>
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600">
              {totalProducts} {isBn ? "টি" : totalProducts === 1 ? "item" : "items"}
            </span>
          </div>

          {/* Search + Filter Controls */}
          <div className="flex w-full items-center gap-2 lg:max-w-lg">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  isBn ? "প্রোডাক্ট খুঁজুন..." : "Search products..."
                }
                className="h-10 w-full rounded-lg border-slate-200 bg-white pl-9 pr-9 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-[#0F172A]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors hover:text-[#0F172A]"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* FILTER BUTTON */}
            <div ref={filterRef} className="relative shrink-0">
              <Button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                className="h-10 rounded-lg bg-[#0F172A] px-3.5 text-xs font-bold text-white hover:bg-slate-800 sm:px-4 sm:text-sm"
              >
                <SlidersHorizontal size={15} />

                <span className="hidden sm:inline">
                  {isBn ? "ফিল্টার" : "Filter"}
                </span>

                {activeFilterCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded bg-white px-1 text-[10px] font-bold text-[#0F172A]">
                    {activeFilterCount}
                  </span>
                )}

                <ChevronDown
                  size={14}
                  className={`hidden transition-transform sm:block ${
                    filterOpen ? "rotate-180" : ""
                  }`}
                />
              </Button>

            {/* =================================
                FILTER POPUP
            ================================= */}

            {filterOpen && (
              <div
                className="
                  absolute
                  right-0
                  top-[calc(100%+8px)]
                  z-50
                  w-[min(340px,calc(100vw-32px))]
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  shadow-[0_20px_60px_rgba(0,0,0,0.15)]
                "
              >
                {/* Popup Header */}

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    border-b
                    border-slate-100
                    px-4
                    py-3
                  "
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Filters
                    </h3>

                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Refine your products
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Close filters"
                    onClick={() => setFilterOpen(false)}
                    className="
                      flex
                      h-7
                      w-7
                      items-center
                      justify-center
                      rounded-full
                      text-slate-400
                      hover:bg-slate-100
                      hover:text-black
                    "
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="max-h-[65vh] overflow-y-auto p-4">
                  {/* CATEGORY */}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-[0.16em]
                          text-slate-400
                        "
                      >
                        Category
                      </p>

                      {categoryLoading && (
                        <Loader2
                          className="
                            h-3.5
                            w-3.5
                            animate-spin
                            text-slate-400
                          "
                        />
                      )}
                    </div>

                    {categoryLoading ? (
                      <div className="grid grid-cols-2 gap-2">
                        {Array.from({
                          length: 4,
                        }).map((_, index) => (
                          <div
                            key={index}
                            className="
                              h-9
                              animate-pulse
                              rounded-lg
                              bg-slate-100
                            "
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {/* ALL */}

                        <button
                          type="button"
                          onClick={() => setSelectedCategory("all")}
                          className={`
                            rounded-lg
                            border
                            px-3
                            py-2
                            text-left
                            text-xs
                            font-semibold
                            transition-colors
                            ${
                              selectedCategory === "all"
                                ? "border-black bg-black text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-black"
                            }
                          `}
                        >
                          All Products
                        </button>

                        {/* CATEGORY LIST */}

                        {categories.map((category) => {
                          const active = selectedCategory === category.name;

                          return (
                            <button
                              key={category._id}
                              type="button"
                              onClick={() => setSelectedCategory(category.name)}
                              className={`
                                  truncate
                                  rounded-lg
                                  border
                                  px-3
                                  py-2
                                  text-left
                                  text-xs
                                  font-semibold
                                  transition-colors
                                  ${
                                    active
                                      ? "border-black bg-black text-white"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-black"
                                  }
                                `}
                            >
                              {category.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* DIVIDER */}

                  <div className="my-5 h-px bg-slate-100" />

                  {/* SORT */}

                  <div>
                    <p
                      className="
                        mb-2
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.16em]
                        text-slate-400
                      "
                    >
                      Sort By
                    </p>

                    <div className="space-y-1.5">
                      {[
                        {
                          value: "default",
                          label: "Featured",
                        },
                        {
                          value: "newest",
                          label: "Newest",
                        },
                        {
                          value: "deals",
                          label: "Flash Sale Deals",
                        },
                        {
                          value: "price-low",
                          label: "Price: Low to High",
                        },
                        {
                          value: "price-high",
                          label: "Price: High to Low",
                        },
                        {
                          value: "name",
                          label: "Name: A to Z",
                        },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setSort(option.value as SortOption)}
                          className={`
                              flex
                              w-full
                              items-center
                              justify-between
                              rounded-lg
                              px-3
                              py-2.5
                              text-left
                              text-xs
                              font-semibold
                              transition-colors
                              ${
                                sort === option.value
                                  ? "bg-slate-100 text-black"
                                  : "text-slate-600 hover:bg-slate-50 hover:text-black"
                              }
                            `}
                        >
                          {option.label}

                          {sort === option.value && (
                            <span className="text-black">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Popup Footer */}

                {hasFilters && (
                  <div
                    className="
                      border-t
                      border-slate-100
                      p-3
                    "
                  >
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-slate-200
                        px-4
                        py-2.5
                        text-xs
                        font-bold
                        text-slate-600
                        transition-colors
                        hover:bg-slate-50
                        hover:text-black
                      "
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          </div>
        </div>

        {/* =====================================
            COMPACT 1-LINE CATEGORY CHIPS SLIDER
        ===================================== */}
        {!categoryLoading && categories.length > 0 && (
          <div className="-mx-4 flex touch-pan-x snap-x snap-mandatory items-center gap-2 overflow-x-auto scroll-smooth px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`inline-flex h-9 shrink-0 snap-start items-center rounded-lg border px-3 text-xs font-bold transition ${
                selectedCategory === "all"
                  ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-[#0F172A]"
              }`}
            >
              {isBn ? "সব" : "All"}
            </button>

            {categories.map((category) => {
              const active = selectedCategory === category.name;
              return (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => setSelectedCategory(category.name)}
                  className={`inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-lg border pl-1.5 pr-3 text-xs font-semibold transition ${
                    active
                      ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-[#0F172A]"
                  }`}
                >
                  {category.image ? (
                    <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded bg-slate-100">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        sizes="24px"
                        className="object-contain p-0.5"
                      />
                    </span>
                  ) : (
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {category.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="whitespace-nowrap">{category.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {search.trim() && (
          <p className="text-xs text-slate-500 sm:text-sm">
            {isBn ? "সার্চ রেজাল্ট:" : "Results for"}{" "}
            <span className="font-bold text-[#0F172A]">{search.trim()}</span>
          </p>
        )}
      </section>

      {/* =====================================
          PRODUCTS
      ===================================== */}

      {isFiltering ? (
        <DeliveryTruckLoader compact />
      ) : sortedProducts.length === 0 ? (
        <section
          className="
            flex
            min-h-[320px]
            items-center
            justify-center
            rounded-3xl
            border
            border-dashed
            border-slate-300
            bg-slate-50
            px-5
          "
        >
          <div className="max-w-md text-center">
            <div
              className="
                mx-auto
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-white
                shadow-sm
              "
            >
              <Search size={23} className="text-slate-400" />
            </div>

            <h3
              className="
                mt-5
                text-lg
                font-bold
                text-slate-900
              "
            >
              No products found
            </h3>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-slate-500
              "
            >
              We couldn&apos;t find products matching your current search or
              category.
            </p>

            <Button
              type="button"
              onClick={clearFilters}
              className="
                mt-5
                rounded-xl
                bg-black
                px-5
                text-sm
                font-semibold
                hover:bg-slate-800
              "
            >
              Clear Filters
            </Button>
          </div>
        </section>
      ) : (
        <>
          <div
            className="
              grid
              grid-cols-2
              gap-3
              sm:gap-5
              lg:grid-cols-3
              xl:grid-cols-4
              2xl:gap-6
            "
          >
            {sortedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Products pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <p className="text-slate-600">
                Page <span className="font-semibold text-slate-950">{currentPage}</span> of{" "}
                <span className="font-semibold text-slate-950">{totalPages}</span> ({totalProducts} products)
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => navigateToPage(Math.max(1, currentPage - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => navigateToPage(Math.min(totalPages, currentPage + 1))}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
