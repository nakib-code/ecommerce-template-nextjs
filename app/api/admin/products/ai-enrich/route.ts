import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import {
  generateMultilingualSearchTags,
  generateTextEmbedding,
} from "@/lib/ai-search";
import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "GEMINI_API_KEY is not configured in environment variables.",
        },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const productId = typeof body?.productId === "string" ? body.productId : "";
    const batchLimit = Math.min(20, Math.max(1, Number(body?.limit) || 10));

    await connectDB();

    const query =
      productId && isValidObjectId(productId)
        ? { _id: productId }
        : {
            $or: [
              { searchTags: { $exists: false } },
              { searchTags: { $size: 0 } },
            ],
          };

    const products = await Product.find(query).limit(batchLimit);
    let enrichedCount = 0;

    for (const product of products) {
      const tags = await generateMultilingualSearchTags({
        title: product.title,
        category: product.category,
        description: product.description,
      });

      const embeddingSource = [
        product.title,
        product.category,
        product.description,
        tags.join(", "),
      ]
        .filter(Boolean)
        .join(" | ");

      const embedding = await generateTextEmbedding(embeddingSource);

      if (tags.length > 0) {
        product.searchTags = tags;
      }
      if (embedding && embedding.length > 0) {
        product.searchEmbedding = embedding;
      }

      await product.save();
      enrichedCount += 1;
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          enrichedCount,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST AI Enrich Products Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to enrich products with AI search metadata" },
      { status: 500 }
    );
  }
}
