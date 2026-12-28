import { notFound } from "next/navigation";
import type { Metadata } from "next";

import LandingFunnelClient from "@/components/landing/LandingFunnelClient";
import connectDB from "@/lib/db";
import { buildDefaultLandingPackages } from "@/lib/landing-page";
import LandingPage from "@/models/LandingPage";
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
      .populate("product", "title price images description")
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
    description?: string;
    images?: Array<{ url: string }>;
  };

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
        price: prod.price,
        image: prod.images?.[0]?.url || "",
        description: prod.description || "",
      }}
      insideDhakaCharge={storeSettings?.insideDhakaCharge ?? 60}
      outsideDhakaCharge={storeSettings?.outsideDhakaCharge ?? 120}
    />
  );
}
