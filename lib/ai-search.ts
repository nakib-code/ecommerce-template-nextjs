export interface ParsedSearchIntent {
  originalQuery: string;
  normalizedQuery: string;
  keywords: string[];
  expandedTerms: string[];
  minPrice?: number;
  maxPrice?: number;
}

export interface SearchableProductLike {
  _id?: unknown;
  title: string;
  description?: string;
  category?: string;
  price: number;
  flashSalePrice?: number;
  isFlashSale?: boolean;
  stock?: number;
  searchTags?: string[];
  searchEmbedding?: number[];
}

const BANGLA_DIGIT_MAP: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

/**
 * Curated Bangla + Banglish + English synonym groups for Bangladesh e-commerce.
 * Works offline at $0 cost and complements Gemini semantic embeddings.
 */
const SYNONYM_GROUPS: string[][] = [
  ["পাঞ্জাবি", "পাঞ্জাবী", "panjabi", "punjabi", "kurta"],
  ["শার্ট", "সার্ট", "shirt", "sart", "formal shirt", "casual shirt"],
  ["টি-শার্ট", "টিশার্ট", "tshirt", "t-shirt", "tee", "polo"],
  ["প্যান্ট", "পেন্ট", "pant", "pants", "trouser", "jeans", "জিন্স", "গ্যাবার্ডিন"],
  ["শাড়ি", "শাড়ি", "saree", "shari", "sharee", "jamdani", "জামদানি"],
  ["থ্রি-পিস", "থ্রিপিস", "three piece", "3 piece", "salwar", "সালোয়ার"],
  ["জুতা", "জুতো", "juta", "shoe", "shoes", "sneaker", "sneakers", "snikers", "loafer"],
  ["ঘড়ি", "ঘড়ি", "ghori", "watch", "smartwatch"],
  ["ব্যাগ", "bag", "backpack", "ব্যাকপ্যাক", "wallet", "মানিব্যাগ"],
  ["অফিস", "অফিসে", "ofis", "ofise", "office", "formal", "ফরমাল"],
  ["বিয়ে", "বিয়ে", "বিয়ের", "biye", "biyer", "wedding", "party", "পার্টি"],
  ["ঈদ", "eid", "festival", "উৎসব"],
  ["কটন", "সুতি", "cotton", "suti"],
  ["লাল", "lal", "red"],
  ["কালো", "kalo", "black"],
  ["সাদা", "sada", "white"],
  ["নীল", "nil", "blue", "navy"],
  ["সবুজ", "sobuj", "green"],
  ["কম", "দাম", "budget", "cheap", "offer", "discount", "অফার"],
  ["কম্বো", "combo", "bundle", "প্যাকেজ"],
];

const STOP_WORDS = new Set([
  "এর",
  "মধ্যে",
  "নিচে",
  "উপরে",
  "টাকা",
  "টাকার",
  "জন্য",
  "পরার",
  "ভালো",
  "একটা",
  "দাও",
  "চাই",
  "taka",
  "takar",
  "tk",
  "bdt",
  "moddhe",
  "niche",
  "porar",
  "jonno",
  "for",
  "under",
  "below",
  "above",
  "over",
  "in",
  "of",
  "the",
  "a",
  "to",
  "with",
]);

export function convertBanglaDigits(input: string): string {
  return input.replace(/[০-৯]/g, (digit) => BANGLA_DIGIT_MAP[digit] ?? digit);
}

/**
 * Parses natural-language Bangla, Banglish, or English queries into structured
 * price filters + expanded multilingual search terms.
 */
export function parseSearchQueryLocally(rawQuery: string): ParsedSearchIntent {
  const originalQuery = rawQuery.trim();
  const normalizedQuery = convertBanglaDigits(originalQuery).toLowerCase();

  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  // Range pattern: "1000-2000" or "1000 to 2000" or "1000 থেকে 2000"
  const rangeMatch = normalizedQuery.match(
    /(\d{2,6})\s*(?:-|to|থেকে|theke)\s*(\d{2,6})/
  );
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    minPrice = Math.min(a, b);
    maxPrice = Math.max(a, b);
  } else {
    // Max price pattern: "under 2000", "below 2000", "2000 টাকার মধ্যে", "2000 takar moddhe"
    const maxBefore = normalizedQuery.match(
      /(?:under|below|max|less than|কম|নিচে)\s*(?:tk|bdt|৳)?\s*(\d{2,6})/
    );
    const maxAfter = normalizedQuery.match(
      /(\d{2,6})\s*(?:tk|bdt|taka|takar|টাকা|টাকার|৳)?\s*(?:এর\s*)?(?:মধ্যে|নিচে|moddhe|niche|under|below)/
    );
    const minMatch = normalizedQuery.match(
      /(?:above|over|min|উপরে|upore)\s*(?:tk|bdt|৳)?\s*(\d{2,6})/
    );

    if (maxBefore) maxPrice = Number(maxBefore[1]);
    else if (maxAfter) maxPrice = Number(maxAfter[1]);

    if (minMatch) minPrice = Number(minMatch[1]);
  }

  // Strip numeric price tokens so they don't pollute keyword matching
  // Keep \p{M} so Bangla combining vowel signs (matras/kar) stay intact
  const cleanedForTokens = normalizedQuery
    .replace(/\d{2,6}/g, " ")
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, " ");

  const rawTokens = cleanedForTokens
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const expanded = new Set<string>(rawTokens);

  for (const token of rawTokens) {
    for (const group of SYNONYM_GROUPS) {
      if (
        group.some(
          (term) =>
            term === token ||
            (token.length >= 3 && (term.includes(token) || token.includes(term)))
        )
      ) {
        for (const synonym of group) {
          expanded.add(synonym);
        }
      }
    }
  }

  return {
    originalQuery,
    normalizedQuery,
    keywords: rawTokens,
    expandedTerms: Array.from(expanded),
    minPrice,
    maxPrice,
  };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Computes hybrid relevance score combining keyword/synonym matching and optional vector similarity.
 */
export function scoreProductForQuery(
  product: SearchableProductLike,
  intent: ParsedSearchIntent,
  queryEmbedding?: number[] | null
): number {
  const effectivePrice =
    product.isFlashSale &&
    typeof product.flashSalePrice === "number" &&
    product.flashSalePrice > 0
      ? product.flashSalePrice
      : product.price;

  if (typeof intent.maxPrice === "number" && effectivePrice > intent.maxPrice) {
    return -1;
  }
  if (typeof intent.minPrice === "number" && effectivePrice < intent.minPrice) {
    return -1;
  }

  const title = (product.title || "").toLowerCase();
  const category = (product.category || "").toLowerCase();
  const description = (product.description || "").toLowerCase();
  const tags = (product.searchTags || []).join(" ").toLowerCase();

  let lexicalScore = 0;

  for (const term of intent.expandedTerms) {
    if (title.includes(term)) lexicalScore += 5;
    if (category.includes(term)) lexicalScore += 3;
    if (tags.includes(term)) lexicalScore += 4;
    if (description.includes(term)) lexicalScore += 1.5;
  }

  let vectorScore = 0;
  if (
    queryEmbedding &&
    queryEmbedding.length > 0 &&
    Array.isArray(product.searchEmbedding) &&
    product.searchEmbedding.length === queryEmbedding.length
  ) {
    vectorScore = Math.max(0, cosineSimilarity(queryEmbedding, product.searchEmbedding)) * 20;
  }

  // Slight boost for in-stock items
  const stockBoost = (product.stock ?? 0) > 0 ? 0.5 : 0;

  return lexicalScore + vectorScore + stockBoost;
}

/**
 * Generates a 768-dim multilingual embedding using Google Gemini Embedding API.
 * Returns null gracefully when GEMINI_API_KEY is not configured.
 */
export async function generateTextEmbedding(
  text: string
): Promise<number[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !text.trim()) return null;

  const model =
    process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:embedContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: { parts: [{ text: text.slice(0, 2000) }] },
          outputDimensionality: 768,
        }),
      }
    );

    if (!response.ok) return null;
    const data = (await response.json()) as {
      embedding?: { values?: number[] };
    };
    return Array.isArray(data?.embedding?.values)
      ? data.embedding.values
      : null;
  } catch {
    return null;
  }
}

/**
 * Uses Gemini Flash-Lite to auto-generate Bangla, Banglish, and English search tags
 * for a product (run once on product create/update).
 */
export async function generateMultilingualSearchTags(params: {
  title: string;
  category: string;
  description?: string;
}): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return [];

  const model =
    process.env.GEMINI_FLASH_MODEL?.trim() || "gemini-2.5-flash-lite";

  const prompt = `Generate 12-18 short e-commerce search keywords/synonyms in Bangla, Banglish (Bengali written in English letters), and English for this Bangladesh e-commerce product. Include occasions (e.g. office, wedding, eid, casual) if relevant. Return ONLY a JSON array of lowercase strings.
Title: ${params.title}
Category: ${params.category}
Description: ${(params.description || "").slice(0, 300)}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) return [];
    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return [];

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item).trim().toLowerCase())
      .filter((item) => item.length >= 2)
      .slice(0, 24);
  } catch {
    return [];
  }
}
