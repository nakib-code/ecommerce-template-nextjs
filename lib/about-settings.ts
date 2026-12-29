import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

export interface AboutPageContent {
  badgeEn: string;
  badgeBn: string;
  headlineEn: string;
  headlineBn: string;
  subtitleEn: string;
  subtitleBn: string;
  storyTitleEn: string;
  storyTitleBn: string;
  storyBodyEn: string;
  storyBodyBn: string;
  missionEn: string;
  missionBn: string;
  visionEn: string;
  visionBn: string;
  imageUrl: string;
  happyCustomers: string;
  deliveryDistricts: string;
  phone: string;
  email: string;
  addressEn: string;
  addressBn: string;
  businessHoursEn: string;
  businessHoursBn: string;
}

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  badgeEn: "About Our Store",
  badgeBn: "আমাদের সম্পর্কে",
  headlineEn: "Quality products, delivered with trust.",
  headlineBn: "মানসম্মত পণ্য, বিশ্বস্ত হোম ডেলিভারি।",
  subtitleEn:
    "We handpick everyday essentials and modern fashion with honest pricing, fast Cash on Delivery, and responsive customer support across Bangladesh.",
  subtitleBn:
    "সঠিক দামে মানসম্মত প্রোডাক্ট, দ্রুত ক্যাশ অন ডেলিভারি এবং নির্ভরযোগ্য কাস্টমার সাপোর্ট—এই তিনটিই আমাদের মূল প্রতিশ্রুতি।",
  storyTitleEn: "Built for simple, reliable online shopping",
  storyTitleBn: "সহজ ও নির্ভরযোগ্য অনলাইন শপিংয়ের জন্য আমাদের পথচলা",
  storyBodyEn:
    "Every product in our catalog is carefully checked for quality before it reaches your doorstep. From effortless browsing to doorstep Cash on Delivery and easy 7-day returns, we focus on making online shopping stress-free.",
  storyBodyBn:
    "আমাদের প্রতিটি প্রোডাক্ট আপনার হাতে পৌঁছানোর আগে ভালোভাবে যাচাই করা হয়। সহজ অর্ডার প্রক্রিয়া, পণ্য হাতে পেয়ে টাকা পরিশোধের সুবিধা এবং ৭ দিনের সহজ রিটার্ন পলিসির মাধ্যমে আমরা দিচ্ছি ঝামেলামুক্ত শপিং অভিজ্ঞতা।",
  missionEn:
    "Deliver authentic, thoughtfully curated products at fair prices with fast nationwide delivery.",
  missionBn:
    "সাশ্রয়ী দামে আসল ও মানসম্মত পণ্য সারাদেশে দ্রুততম সময়ে পৌঁছে দেওয়া।",
  visionEn:
    "Become the most trusted everyday shopping destination for customers across all 64 districts.",
  visionBn:
    "বাংলাদেশের ৬৪ জেলার মানুষের কাছে সবচেয়ে বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম হয়ে ওঠা।",
  imageUrl: "",
  happyCustomers: "5,000+",
  deliveryDistricts: "64",
  phone: "+880 1856-682104",
  email: "support@nakivo.com",
  addressEn: "Dhaka, Bangladesh",
  addressBn: "ঢাকা, বাংলাদেশ",
  businessHoursEn: "Sat – Thu: 10:00 AM – 10:00 PM",
  businessHoursBn: "শনি – বৃহস্পতি: সকাল ১০টা – রাত ১০টা",
};

export function normalizeAboutContent(
  raw?: Partial<AboutPageContent> | null
): AboutPageContent {
  const safe = (val: unknown, fallback: string) =>
    typeof val === "string" && val.trim() ? val.trim() : fallback;

  return {
    badgeEn: safe(raw?.badgeEn, DEFAULT_ABOUT_CONTENT.badgeEn),
    badgeBn: safe(raw?.badgeBn, DEFAULT_ABOUT_CONTENT.badgeBn),
    headlineEn: safe(raw?.headlineEn, DEFAULT_ABOUT_CONTENT.headlineEn),
    headlineBn: safe(raw?.headlineBn, DEFAULT_ABOUT_CONTENT.headlineBn),
    subtitleEn: safe(raw?.subtitleEn, DEFAULT_ABOUT_CONTENT.subtitleEn),
    subtitleBn: safe(raw?.subtitleBn, DEFAULT_ABOUT_CONTENT.subtitleBn),
    storyTitleEn: safe(raw?.storyTitleEn, DEFAULT_ABOUT_CONTENT.storyTitleEn),
    storyTitleBn: safe(raw?.storyTitleBn, DEFAULT_ABOUT_CONTENT.storyTitleBn),
    storyBodyEn: safe(raw?.storyBodyEn, DEFAULT_ABOUT_CONTENT.storyBodyEn),
    storyBodyBn: safe(raw?.storyBodyBn, DEFAULT_ABOUT_CONTENT.storyBodyBn),
    missionEn: safe(raw?.missionEn, DEFAULT_ABOUT_CONTENT.missionEn),
    missionBn: safe(raw?.missionBn, DEFAULT_ABOUT_CONTENT.missionBn),
    visionEn: safe(raw?.visionEn, DEFAULT_ABOUT_CONTENT.visionEn),
    visionBn: safe(raw?.visionBn, DEFAULT_ABOUT_CONTENT.visionBn),
    imageUrl: typeof raw?.imageUrl === "string" ? raw.imageUrl.trim() : "",
    happyCustomers: safe(
      raw?.happyCustomers,
      DEFAULT_ABOUT_CONTENT.happyCustomers
    ),
    deliveryDistricts: safe(
      raw?.deliveryDistricts,
      DEFAULT_ABOUT_CONTENT.deliveryDistricts
    ),
    phone: safe(raw?.phone, DEFAULT_ABOUT_CONTENT.phone),
    email: safe(raw?.email, DEFAULT_ABOUT_CONTENT.email),
    addressEn: safe(raw?.addressEn, DEFAULT_ABOUT_CONTENT.addressEn),
    addressBn: safe(raw?.addressBn, DEFAULT_ABOUT_CONTENT.addressBn),
    businessHoursEn: safe(
      raw?.businessHoursEn,
      DEFAULT_ABOUT_CONTENT.businessHoursEn
    ),
    businessHoursBn: safe(
      raw?.businessHoursBn,
      DEFAULT_ABOUT_CONTENT.businessHoursBn
    ),
  };
}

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
