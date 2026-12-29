import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist_Mono, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

import RouteProgressBar from "@/components/ui/RouteProgressBar";
import QueryProvider from "@/providers/QueryProvider";
import AuthProvider from "@/providers/AuthProvider";
import LanguageProvider from "@/providers/LanguageProvider";
import MarketingProvider from "@/providers/MarketingProvider";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";
import { getPublicMarketingConfig } from "@/service/marketing/marketing-settings.service";

import { Toaster } from "sonner";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [{ siteName, faviconUrl }, marketingConfig] = await Promise.all([
    getWebsiteSettings(),
    getPublicMarketingConfig(),
  ]);

  const googleVerification =
    marketingConfig.searchConsole.enabled &&
    marketingConfig.searchConsole.verificationCode
      ? marketingConfig.searchConsole.verificationCode
      : undefined;

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_BASE_URL || "https://nakivo.vercel.app"
    ),
    title: {
      default: `${siteName} — Online Store`,
      template: `%s | ${siteName}`,
    },
    description: `Shop curated fashion, electronics, and everyday essentials at ${siteName} with fast Cash on Delivery across Bangladesh.`,
    ...(googleVerification
      ? {
          verification: {
            google: googleVerification,
          },
        }
      : {}),
    ...(faviconUrl
      ? {
          icons: {
            icon: faviconUrl,
            shortcut: faviconUrl,
            apple: faviconUrl,
          },
        }
      : {}),
    openGraph: {
      siteName,
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const marketingConfig = await getPublicMarketingConfig();

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${hindSiliguri.variable} ${geistMono.variable}`}
    >
      <body className="bg-[#FAF9F6] font-sans text-[#09090B] antialiased">
        <AuthProvider>
          <QueryProvider>
            <LanguageProvider>
              <MarketingProvider initialConfig={marketingConfig}>
                <Suspense fallback={null}>
                  <RouteProgressBar />
                </Suspense>
                {children}
                <Toaster richColors position="top-right" />
              </MarketingProvider>
            </LanguageProvider>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}