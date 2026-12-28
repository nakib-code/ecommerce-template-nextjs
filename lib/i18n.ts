export type Locale = "en" | "bn";

export const LOCALE_COOKIE_NAME = "nakibo_locale";
export const DEFAULT_LOCALE: Locale = "en";

export const dictionaries = {
  en: {
    nav: {
      home: "Home",
      products: "Products",
      combo: "Combo",
      about: "About",
      contact: "Contact",
      searchPlaceholder: "Search products...",
      login: "Sign In",
      dashboard: "Dashboard",
      cart: "Cart",
    },
    product: {
      addToCart: "Add to Cart",
      buyNow: "Order Now",
      outOfStock: "Out of Stock",
      inStock: "In Stock",
      flashSale: "Flash Sale",
      featured: "Featured",
      price: "Price",
      quantity: "Quantity",
      description: "Description",
    },
    checkout: {
      title: "Checkout",
      placeOrder: "Confirm Order",
      cashOnDelivery: "Cash on Delivery",
      insideDhaka: "Inside Dhaka",
      outsideDhaka: "Outside Dhaka",
      deliveryCharge: "Delivery Charge",
      freeDelivery: "Free Delivery",
      subtotal: "Subtotal",
      total: "Total",
      couponPlaceholder: "Enter coupon code",
      applyCoupon: "Apply",
    },
    common: {
      loading: "Loading...",
      viewAll: "View All",
      noResults: "No products found",
    },
  },
  bn: {
    nav: {
      home: "হোম",
      products: "প্রোডাক্ট",
      combo: "কম্বো অফার",
      about: "আমাদের সম্পর্কে",
      contact: "যোগাযোগ",
      searchPlaceholder: "প্রোডাক্ট খুঁজুন (যেমন: পাঞ্জাবি, শার্ট)...",
      login: "লগইন",
      dashboard: "ড্যাশবোর্ড",
      cart: "কার্ট",
    },
    product: {
      addToCart: "কার্টে যোগ করুন",
      buyNow: "অর্ডার করুন",
      outOfStock: "স্টক শেষ",
      inStock: "স্টকে আছে",
      flashSale: "ফ্ল্যাশ সেল",
      featured: "জনপ্রিয়",
      price: "মূল্য",
      quantity: "পরিমাণ",
      description: "বিস্তারিত",
    },
    checkout: {
      title: "চেকআউট",
      placeOrder: "অর্ডার কনফার্ম করুন",
      cashOnDelivery: "ক্যাশ অন ডেলিভারি",
      insideDhaka: "ঢাকার ভেতরে",
      outsideDhaka: "ঢাকার বাইরে",
      deliveryCharge: "ডেলিভারি চার্জ",
      freeDelivery: "ফ্রি ডেলিভারি",
      subtotal: "সাবটোটাল",
      total: "সর্বমোট",
      couponPlaceholder: "কুপন কোড লিখুন",
      applyCoupon: "প্রয়োগ করুন",
    },
    common: {
      loading: "লোড হচ্ছে...",
      viewAll: "সব দেখুন",
      noResults: "কোনো প্রোডাক্ট পাওয়া যায়নি",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function isValidLocale(value: unknown): value is Locale {
  return value === "en" || value === "bn";
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

/**
 * Returns Bangla text when locale is "bn" and Bangla text is provided,
 * otherwise cleanly falls back to English text.
 */
export function getLocalizedText(
  enText: string,
  bnText: string | undefined | null,
  locale: Locale
): string {
  if (locale === "bn" && bnText && bnText.trim().length > 0) {
    return bnText.trim();
  }
  return enText;
}
