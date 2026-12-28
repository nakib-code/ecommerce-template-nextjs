import type { MetadataRoute } from "next";

import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";

export const revalidate = 3600; // Revalidate sitemap every 1 hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/combo`, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    await connectDB();

    const [products, categories] = await Promise.all([
      Product.find({}).select("_id updatedAt").lean(),
      Category.find({}).select("slug updatedAt").lean(),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = categories
      .filter((c) => Boolean(c.slug))
      .map((c) => ({
        url: `${baseUrl}/category/${encodeURIComponent(String(c.slug))}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));

    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${baseUrl}/products/${String(p._id)}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "daily" as const,
      priority: 0.85,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    // Graceful fallback during build environments without a live DB connection
    return staticRoutes;
  }
}
