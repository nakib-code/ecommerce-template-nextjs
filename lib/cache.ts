import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  PRODUCTS: "products",
  CATEGORIES: "categories",
  HERO: "hero",
  STORE_SETTINGS: "store-settings",
  MARKETING_SETTINGS: "marketing-settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/**
 * Edge/CDN cache headers for public read-only catalog endpoints.
 * Cloudflare / Vercel Edge will cache responses for 60s and serve stale
 * for up to 5 minutes while revalidating in the background.
 */
export const PUBLIC_CATALOG_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
} as const;

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

export function invalidateCacheTags(tags: CacheTag[], paths: string[] = []) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, "max");
    } catch {
      // Safe fallback when invoked outside a Next.js request context (e.g. unit tests)
    }
  }

  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Safe fallback outside Next.js request context
    }
  }
}
