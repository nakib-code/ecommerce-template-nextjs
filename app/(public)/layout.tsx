import Footer from "@/components/Footer";
import Navbar from "@/components/navbar/Navbar";
import { getAllCategories } from "@/service/category/category.service";
import { getComboProducts } from "@/service/product.service";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ siteName, logoUrl }, rawCategories, comboProducts] =
    await Promise.all([
      getWebsiteSettings(),
      getAllCategories().catch(() => []),
      getComboProducts().catch(() => []),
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
      />
    </>
  );
}
