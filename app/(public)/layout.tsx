import Footer from "@/components/Footer";
import Navbar from "@/components/navbar/Navbar";
import { getCachedStoreShell } from "@/lib/store-cache";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { siteName, logoUrl, footerCategories, hasCombo, storeInfo } =
    await getCachedStoreShell();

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
