import type { Metadata } from "next";

import Categories from "@/components/home/Categories";
import FlashSale from "@/components/home/FlashSale";
import Hero, { type HeroTemplateType } from "@/components/home/hero/Hero";
import ProductShowcaseTabs from "@/components/home/ProductShowcaseTabs";
import PromoBanner from "@/components/home/PromoBanner";
import TrustStrip from "@/components/home/TrustStrip";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { getAboutPageContent } from "@/lib/about-settings";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";
import { getComboProducts, getProducts } from "@/service/product.service";
import { getActiveHeroBanners } from "@/service/hero.service";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getWebsiteSettings();

  return {
    title: {
      absolute: `${siteName} — Online Store`,
    },
    description: `Discover featured collections, flash sales, and everyday essentials at ${siteName}.`,
  };
}

export default async function HomePage() {
  const [
    banners,
    featuredProducts,
    flashSaleProducts,
    comboProducts,
    heroTemplate,
    storeInfo,
  ] = await Promise.all([
      getActiveHeroBanners(),
      getProducts({
        limit: 8,
        featured: true,
      }),
      getProducts({
        limit: 8,
        flashSale: true,
      }),
      getComboProducts().catch(() => []),
      connectDB()
        .then(() =>
          StoreSettings.collection.findOne(
            { key: "store" },
            { projection: { heroTemplate: 1 } }
          )
        )
        .then(
          (doc) => (doc?.heroTemplate as HeroTemplateType) || "carousel"
        )
        .catch(() => "carousel" as HeroTemplateType),
      getAboutPageContent(),
    ]);

  const hasCombo = comboProducts.length > 0;

  return (
    <div className="bg-[#FAF9F6]">
      <Hero banners={banners} template={heroTemplate} />

      <div className="space-y-6 py-5 sm:space-y-10 sm:py-8">
        <Categories />
        <ProductShowcaseTabs
          featuredProducts={featuredProducts}
          flashSaleProducts={flashSaleProducts}
        />
        <FlashSale products={flashSaleProducts} />
        <PromoBanner hasCombo={hasCombo} />
      </div>

      <TrustStrip />
      <WhyChooseUs supportPhone={storeInfo.phone} />
    </div>
  );
}
