// lib/env.ts

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

function optional(name: string): string {
  return process.env[name] ?? "";
}

export const env = {
  // =========================
  // Database
  // =========================
  MONGODB_URI: required("MONGODB_URI"),

  // =========================
  // Google Authentication
  // =========================
  GOOGLE_CLIENT_ID: required("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: required("GOOGLE_CLIENT_SECRET"),

  // =========================
  // NextAuth
  // =========================
  NEXTAUTH_SECRET: required("NEXTAUTH_SECRET"),
  NEXTAUTH_URL: required("NEXTAUTH_URL"),

  // =========================
  // Stripe (optional while COD-only)
  // =========================
  STRIPE_SECRET_KEY: optional("STRIPE_SECRET_KEY"),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: optional(
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"
  ),
  STRIPE_WEBHOOK_SECRET: optional("STRIPE_WEBHOOK_SECRET"),

  // =========================
  // Application URLs
  // =========================
  NEXT_PUBLIC_BASE_URL: required("NEXT_PUBLIC_BASE_URL"),

  // =========================
  // Storage Provider ("r2" | "cloudinary")
  // =========================
  STORAGE_PROVIDER: (optional("STORAGE_PROVIDER") || "cloudinary").toLowerCase(),

  // Cloudflare R2 (Zero-egress object storage)
  R2_ACCOUNT_ID: optional("R2_ACCOUNT_ID"),
  R2_ACCESS_KEY_ID: optional("R2_ACCESS_KEY_ID"),
  R2_SECRET_ACCESS_KEY: optional("R2_SECRET_ACCESS_KEY"),
  R2_BUCKET_NAME: optional("R2_BUCKET_NAME"),
  R2_PUBLIC_URL: optional("R2_PUBLIC_URL"),

  // =========================
  // Cloudinary (optional when STORAGE_PROVIDER=r2)
  // =========================
  CLOUDINARY_CLOUD_NAME: optional("CLOUDINARY_CLOUD_NAME"),
  CLOUDINARY_API_KEY: optional("CLOUDINARY_API_KEY"),
  CLOUDINARY_API_SECRET: optional("CLOUDINARY_API_SECRET"),

  // =========================
  // Marketing & Analytics (Server-only / Optional)
  // =========================
  META_CAPI_ACCESS_TOKEN: optional("META_CAPI_ACCESS_TOKEN"),
  META_CAPI_TEST_EVENT_CODE: optional("META_CAPI_TEST_EVENT_CODE"),
  META_CAPI_API_VERSION: optional("META_CAPI_API_VERSION") || "v21.0",
  GOOGLE_SITE_VERIFICATION: optional("GOOGLE_SITE_VERIFICATION"),

  // =========================
  // AI Smart Search (Optional — Gemini)
  // =========================
  GEMINI_API_KEY: optional("GEMINI_API_KEY"),
  GEMINI_EMBEDDING_MODEL:
    optional("GEMINI_EMBEDDING_MODEL") || "gemini-embedding-001",
  GEMINI_FLASH_MODEL:
    optional("GEMINI_FLASH_MODEL") || "gemini-2.5-flash-lite",

  // =========================
  // Bangladesh Courier Integrations (Optional)
  // =========================
  STEADFAST_API_KEY: optional("STEADFAST_API_KEY"),
  STEADFAST_SECRET_KEY: optional("STEADFAST_SECRET_KEY"),
  PATHAO_BASE_URL:
    optional("PATHAO_BASE_URL") || "https://api-hermes.pathao.com",
  PATHAO_ACCESS_TOKEN: optional("PATHAO_ACCESS_TOKEN"),
  PATHAO_STORE_ID: optional("PATHAO_STORE_ID"),
};
