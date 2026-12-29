import { unstable_cache } from "next/cache";

import { getAboutPageContent } from "@/lib/about-settings";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getAllCategories } from "@/service/category/category.service";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export const getCachedStoreShell = unstable_cache(
  async () => {
    const [{ siteName, logoUrl }, rawCategories, storeInfo, hasCombo] =
      await Promise.all([
        getWebsiteSettings().catch(() => ({ siteName: "NAKIVO", logoUrl: "" })),
        getAllCategories().catch(() => []),
        getAboutPageContent(),
        connectDB()
          .then(() =>
            Product.exists({
              placement: { $in: ["combo", "both"] },
              stock: { $gt: 0 },
            })
          )
          .then((doc) => Boolean(doc))
          .catch(() => false),
      ]);

    const footerCategories = rawCategories.slice(0, 3).map((cat) => ({
      name: cat.name,
      slug: cat.slug,
    }));

    return {
      siteName: siteName || "NAKIVO",
      logoUrl: logoUrl || "",
      footerCategories,
      hasCombo,
      storeInfo,
    };
  },
  ["store-shell-v1"],
  {
    revalidate: 60,
    tags: ["store-shell", "products", "categories", "settings"],
  }
);
