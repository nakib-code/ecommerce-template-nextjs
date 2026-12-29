import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";
import {
  DEFAULT_ABOUT_CONTENT,
  normalizeAboutContent,
  type AboutPageContent,
} from "@/lib/about-defaults";

export {
  DEFAULT_ABOUT_CONTENT,
  normalizeAboutContent,
  type AboutPageContent,
};

export async function getAboutPageContent(): Promise<AboutPageContent> {
  try {
    await connectDB();
    const doc = await StoreSettings.collection.findOne(
      { key: "store" },
      { projection: { aboutPage: 1 } }
    );
    return normalizeAboutContent(
      (doc?.aboutPage as Partial<AboutPageContent> | undefined) ?? null
    );
  } catch {
    return DEFAULT_ABOUT_CONTENT;
  }
}
