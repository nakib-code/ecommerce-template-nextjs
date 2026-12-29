"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";

import AuthHeader from "./AuthHeader";
import GoogleButton from "./GoogleButton";
import { useLanguage } from "@/providers/LanguageProvider";

function getSafeCallbackUrl(rawCallbackUrl: string | null): string {
  if (!rawCallbackUrl) {
    return "/";
  }

  const trimmed = rawCallbackUrl.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.startsWith("/login") ||
    trimmed.startsWith("/register")
  ) {
    return "/";
  }

  return trimmed;
}

function getAuthErrorMessage(errorParam: string | null): string | null {
  if (!errorParam) return null;
  switch (errorParam) {
    case "blocked":
      return "Your account has been suspended. Please contact support for assistance.";
    case "OAuthAccountNotLinked":
      return "This email is associated with an unlinked account. Try signing in with Email & Password.";
    case "AccessDenied":
      return "Sign-in was denied. Your account may be suspended or unavailable.";
    case "CredentialsSignin":
      return "Invalid email or password. Please check your credentials and try again.";
    default:
      return "Sign-in failed. Please try again or use another sign-in method.";
  }
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const urlError = getAuthErrorMessage(searchParams.get("error"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const activeError = formError || urlError;

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setFormError(getAuthErrorMessage(result.error));
        return;
      }

      router.push(result?.url || callbackUrl);
      router.refresh();
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBn ? "স্টোরে ফিরে যান" : "Back to Store"}
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <AuthHeader
          title={isBn ? "স্বাগতম" : "Welcome Back"}
          subtitle={
            isBn
              ? "অর্ডার ও অ্যাকাউন্ট ম্যানেজ করতে ইমেইল অথবা Google দিয়ে লগইন করুন"
              : "Sign in with email or Google to manage orders and profile"
          }
        />

        {activeError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 sm:text-sm"
          >
            {activeError}
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleCredentialsSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {isBn ? "ইমেইল অ্যাড্রেস" : "Email Address"}
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm outline-none transition focus:border-[#0F172A] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {isBn ? "পাসওয়ার্ড" : "Password"}
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 pr-10 text-sm outline-none transition focus:border-[#0F172A] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading
              ? isBn
                ? "লগইন হচ্ছে..."
                : "Signing in..."
              : isBn
                ? "লগইন করুন"
                : "Sign In"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-semibold uppercase text-slate-400">
            {isBn ? "অথবা" : "Or continue with"}
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <GoogleButton callbackUrl={callbackUrl} />

        <p className="mt-6 text-center text-xs leading-5 text-slate-500">
          {isBn ? (
            <>
              অর্ডার করতে কোনো অ্যাকাউন্ট লাগে না — সরাসরি{" "}
              <Link
                href="/checkout"
                className="font-bold text-[#0F172A] underline-offset-4 hover:underline"
              >
                গেস্ট চেকআউট করুন
              </Link>
              ।
            </>
          ) : (
            <>
              No account is required to place an order — you can{" "}
              <Link
                href="/checkout"
                className="font-bold text-[#0F172A] underline-offset-4 hover:underline"
              >
                checkout as a guest
              </Link>{" "}
              anytime.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
