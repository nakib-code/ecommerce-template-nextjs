import type { Metadata } from "next";

import ContactPageClient from "@/components/contact/ContactPageClient";
import { getAboutPageContent } from "@/lib/about-settings";
import { getWebsiteSettings } from "@/service/settings/website-settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with our support team via phone, WhatsApp, or email for fast assistance.",
};

export default async function ContactPage() {
  const [{ siteName }, contact] = await Promise.all([
    getWebsiteSettings().catch(() => ({ siteName: "NAKIVO" })),
    getAboutPageContent(),
  ]);

  return (
    <ContactPageClient
      siteName={siteName || "NAKIVO"}
      contact={contact}
    />
  );
}
