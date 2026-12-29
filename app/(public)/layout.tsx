import Footer from "@/components/Footer";
import Navbar from "@/components/navbar/Navbar";
import { getAboutPageContent } from "@/lib/about-settings";
import { getAllCategories } from "@/service/category/category.service";
import { getComboProducts } from "@/service/product.service";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ siteName, logoUrl }, rawCategories, comboProducts, storeInfo] =
    await Promise.all([
      getWebsiteSettings(),
      getAllCategories().catch(() => []),
      getComboProducts().catch(() => []),
      getAboutPageContent(),
    ]);

  const hasCombo = comboProducts.length > 0;

  const footerCategories = rawCategories.slice(0, 3).map((cat) => ({
    name: cat.name,
    slug: cat.slug,
  }));

  return (
    <>
      <Navbar siteName={siteName} logoUrl={logoUrl} hasCombo={hasCombo} />
      <main>{children}</main>
      <Footer
        siteName={siteName}
        logoUrl={logoUrl}
        categories={footerCategories}
        hasCombo={hasCombo}
        contactPhone={storeInfo.phone}
        contactEmail={storeInfo.email}
        addressEn={storeInfo.addressEn}
        addressBn={storeInfo.addressBn}
      />
    </>
  );
}
