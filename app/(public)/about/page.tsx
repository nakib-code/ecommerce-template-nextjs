import type { Metadata } from "next";

import AboutPageClient from "@/components/about/AboutPageClient";
import { getAboutPageContent } from "@/lib/about-settings";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about our store, mission, and commitment to quality products with fast Cash on Delivery across Bangladesh.",
};

export default async function AboutPage() {
  const [{ siteName }, content] = await Promise.all([
    getWebsiteSettings().catch(() => ({ siteName: "NAKIVO" })),
    getAboutPageContent(),
  ]);

  let productCount = 0;
  let categoryCount = 0;
  try {
    await connectDB();
    [productCount, categoryCount] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
    ]);
  } catch {
    // Graceful fallback
  }

  return (
    <AboutPageClient
      siteName={siteName || "NAKIVO"}
      content={content}
      productCount={productCount}
      categoryCount={categoryCount}
    />
  );
}
