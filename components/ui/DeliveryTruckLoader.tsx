"use client";

import { useLanguage } from "@/providers/LanguageProvider";

interface DeliveryTruckLoaderProps {
  compact?: boolean;
}

export default function DeliveryTruckLoader({
  compact = false,
}: DeliveryTruckLoaderProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center bg-[#FAF9F6] px-4 ${
        compact ? "min-h-[220px] py-8" : "min-h-[65vh] py-16"
      }`}
    >
      {/* Animated Colorful Stroke Delivery Truck Track */}
      <div className="relative w-60 overflow-hidden sm:w-72">
        {/* Moving Truck Wrapper */}
        <div className="animate-truck-drive inline-flex items-end">
          {/* Warm Amber Speed Wind Lines */}
          <svg
            width="30"
            height="34"
            viewBox="0 0 30 34"
            fill="none"
            className="mb-3 -mr-1"
            aria-hidden="true"
          >
            <line
              x1="4"
              y1="10"
              x2="24"
              y2="10"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-pulse"
            />
            <line
              x1="10"
              y1="17"
              x2="27"
              y2="17"
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="6"
              y1="24"
              x2="21"
              y2="24"
              stroke="#FBBF24"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-pulse"
            />
          </svg>

          {/* Colorful Midnight Navy + Warm Amber Stroke Delivery Van */}
          <svg
            width="70"
            height="46"
            viewBox="0 0 70 46"
            fill="none"
            className="animate-truck-bounce"
            aria-hidden="true"
          >
            {/* Cargo Box Body */}
            <rect
              x="4"
              y="7"
              width="37"
              height="26"
              rx="3.5"
              fill="#FEF3C7"
              stroke="#0F172A"
              strokeWidth="2.2"
            />
            {/* Warm Amber Cargo Accent Stripe */}
            <rect x="5.2" y="24" width="34.6" height="4.5" fill="#F59E0B" />
            {/* Mini Parcel Box Mark */}
            <rect
              x="16"
              y="12"
              width="13"
              height="9"
              rx="1.5"
              fill="#FFFFFF"
              stroke="#D97706"
              strokeWidth="1.5"
            />
            <line
              x1="22.5"
              y1="12"
              x2="22.5"
              y2="21"
              stroke="#D97706"
              strokeWidth="1.3"
            />

            {/* Cabin */}
            <path
              d="M41 14H54.5C55.6 14 56.6 14.6 57.2 15.6L62 24C62.3 24.6 62.5 25.2 62.5 25.9V31C62.5 32.1 61.6 33 60.5 33H41V14Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Cabin Window (Soft Sky Blue) */}
            <path
              d="M45 18H53.5L57 24H45V18Z"
              fill="#E0F2FE"
              stroke="#0F172A"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Headlight Glow */}
            <rect x="60.5" y="27" width="3" height="3" rx="1" fill="#F59E0B" />

            {/* Rear Wheel */}
            <circle
              cx="17"
              cy="34.5"
              r="5.5"
              fill="#0F172A"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <circle cx="17" cy="34.5" r="2.2" fill="#FBBF24" />

            {/* Front Wheel */}
            <circle
              cx="51"
              cy="34.5"
              r="5.5"
              fill="#0F172A"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <circle cx="51" cy="34.5" r="2.2" fill="#FBBF24" />
          </svg>
        </div>

        {/* Road / Progress Track (Navy + Warm Amber Gradient) */}
        <div className="relative mt-0.5 h-[3.5px] w-full overflow-hidden rounded-full bg-slate-200/90">
          <div className="animate-road-progress h-full w-1/2 rounded-full bg-gradient-to-r from-[#0F172A] via-[#F59E0B] to-[#0F172A]" />
        </div>
      </div>

      {/* Label */}
      <p className="mt-3.5 text-xs font-bold tracking-wide text-slate-600">
        {isBn ? "লোড হচ্ছে..." : "Loading..."}
      </p>
    </div>
  );
}
