import { NextRequest, NextResponse } from "next/server";

import {
  generateTextEmbedding,
  parseSearchQueryLocally,
  scoreProductForQuery,
} from "@/lib/ai-search";
import { PUBLIC_CATALOG_CACHE_HEADERS } from "@/lib/cache";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

declare global {
  var __nakiboQueryEmbeddingCache:
    | Map<string, { embedding: number[]; expiresAt: number }>
    | undefined;
}

const embeddingCache =
  global.__nakiboQueryEmbeddingCache ??
  (global.__nakiboQueryEmbeddingCache = new Map());

const EMBEDDING_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_CACHE_SIZE = 500;

async function getCachedQueryEmbedding(query: string): Promise<number[] | null> {
  const key = query.trim().toLowerCase();
  const now = Date.now();
  const cached = embeddingCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.embedding;
  }

  const embedding = await generateTextEmbedding(query);
  if (embedding) {
    if (embeddingCache.size >= MAX_CACHE_SIZE) {
      const oldestKey = embeddingCache.keys().next().value;
      if (oldestKey) embeddingCache.delete(oldestKey);
    }
    embeddingCache.set(key, {
      embedding,
      expiresAt: now + EMBEDDING_CACHE_TTL_MS,
    });
  }
  return embedding;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const limitParam = Number(searchParams.get("limit") || 12);
    const limit = Math.min(24, Math.max(1, Number.isFinite(limitParam) ? Math.floor(limitParam) : 12));

    if (!q) {
      return NextResponse.json(
        {
          success: true,
          data: [],
          intent: null,
        },
        { status: 200, headers: PUBLIC_CATALOG_CACHE_HEADERS }
      );
    }

    const intent = parseSearchQueryLocally(q);
    await connectDB();

    const [queryEmbedding, products] = await Promise.all([
      getCachedQueryEmbedding(intent.normalizedQuery),
      Product.find({})
        .select(
          "title description category price stock images ratings soldCount isFeatured isFlashSale flashSalePrice flashSaleStart flashSaleEnd placement comboPrice searchTags +searchEmbedding"
        )
        .lean(),
    ]);

    const ranked = products
      .map((product) => ({
        product,
        score: scoreProductForQuery(product, intent, queryEmbedding),
      }))
      .filter((entry) => entry.score > 0.5)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ product, score }) => {
        const { searchEmbedding: _omit, ...publicProduct } = product;
        void _omit;
        return {
          ...publicProduct,
          relevanceScore: Math.round(score * 100) / 100,
        };
      });

    return NextResponse.json(
      {
        success: true,
        data: ranked,
        intent: {
          keywords: intent.keywords,
          minPrice: intent.minPrice ?? null,
          maxPrice: intent.maxPrice ?? null,
          aiVectorUsed: Boolean(queryEmbedding),
        },
      },
      { status: 200, headers: PUBLIC_CATALOG_CACHE_HEADERS }
    );
  } catch (error) {
    console.error("GET Smart Search Error:", error);
    return NextResponse.json(
      { success: false, message: "Smart search failed" },
      { status: 500 }
    );
  }
}
