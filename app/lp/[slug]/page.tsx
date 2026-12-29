import { notFound } from "next/navigation";
import type { Metadata } from "next";

import LandingFunnelClient from "@/components/landing/LandingFunnelClient";
import connectDB from "@/lib/db";
import { buildDefaultLandingPackages } from "@/lib/landing-page";
import LandingPage from "@/models/LandingPage";
import Product from "@/models/Product";
import StoreSettings from "@/models/StoreSettings";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const page = await LandingPage.findOne({ slug, isActive: true })
    .select("headline subheadline")
    .lean();

  if (!page) {
    return { title: "Offer Not Found" };
  }

  return {
    title: page.headline,
    description: page.subheadline || page.headline,
  };
}

export default async function SingleProductLandingPage({ params }: PageProps) {
  const { slug } = await params;
  await connectDB();

  const [landingPage, storeSettings, websiteSettings] = await Promise.all([
    LandingPage.findOne({ slug, isActive: true })
      .populate("product", "title price images description category stock variants")
      .lean(),
    StoreSettings.findOne({ key: "store" })
      .select("insideDhakaCharge outsideDhakaCharge")
      .lean(),
    getWebsiteSettings().catch(() => ({ siteName: "Store" })),
  ]);

  if (!landingPage || !landingPage.product) {
    notFound();
  }

  const prod = landingPage.product as unknown as {
    _id: unknown;
    title: string;
    price: number;
    category?: string;
    stock?: number;
    description?: string;
    images?: Array<{ url: string }>;
    variants?: Array<{
      sku: string;
      name?: string;
      size?: string;
      color?: string;
      price?: number;
      stock: number;
    }>;
  };

  // Fetch up to 3 in-stock related products from the same category for 1-click Order Bump upsells
  let rawUpsells = await Product.find({
    _id: { $ne: prod._id },
    ...(prod.category ? { category: prod.category } : {}),
    stock: { $gt: 0 },
    placement: { $ne: "combo" },
  })
    .select("title price images category stock")
    .limit(3)
    .lean();

  if (rawUpsells.length === 0) {
    rawUpsells = await Product.find({
      _id: { $ne: prod._id },
      stock: { $gt: 0 },
      placement: { $ne: "combo" },
    })
      .select("title price images category stock")
      .limit(3)
      .lean();
  }

  const upsellProducts = rawUpsells.map((u) => ({
    _id: String(u._id),
    title: u.title,
    price: Number(u.price || 0),
    category: u.category || "",
    image: u.images?.[0]?.url || "",
  }));

  const packages =
    Array.isArray(landingPage.packages) && landingPage.packages.length > 0
      ? landingPage.packages
      : buildDefaultLandingPackages(prod.price);

  return (
    <LandingFunnelClient
      siteName={websiteSettings.siteName}
      headline={landingPage.headline}
      subheadline={landingPage.subheadline}
      badgeText={landingPage.badgeText}
      themeColor={landingPage.themeColor}
      benefits={landingPage.benefits || []}
      packages={packages}
      product={{
        _id: String(prod._id),
        title: prod.title,
        price: Number(prod.price || 0),
        category: prod.category || "",
        stock: Number(prod.stock ?? 0),
        image: prod.images?.[0]?.url || "",
        description: prod.description || "",
        variants: Array.isArray(prod.variants)
          ? prod.variants.map((v) => ({
              sku: v.sku,
              size: v.size || "",
              color: v.color || "",
              ...(typeof v.price === "number" ? { price: v.price } : {}),
              stock: Number(v.stock ?? 0),
            }))
          : [],
      }}
      upsellProducts={upsellProducts}
      insideDhakaCharge={storeSettings?.insideDhakaCharge ?? 60}
      outsideDhakaCharge={storeSettings?.outsideDhakaCharge ?? 120}
    />
  );
}
