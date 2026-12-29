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
        compact ? "min-h-[240px] py-10" : "min-h-[65vh] py-16"
      }`}
    >
      {/* Animated Stroke Delivery Truck Track */}
      <div className="relative w-56 overflow-hidden sm:w-64">
        {/* Moving Truck Wrapper */}
        <div className="animate-truck-drive inline-flex items-end">
          {/* Speed Wind Lines */}
          <svg
            width="28"
            height="32"
            viewBox="0 0 28 32"
            fill="none"
            className="mb-3 -mr-1 text-slate-400"
            aria-hidden="true"
          >
            <line
              x1="4"
              y1="10"
              x2="24"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-pulse"
            />
            <line
              x1="10"
              y1="16"
              x2="26"
              y2="16"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <line
              x1="6"
              y1="22"
              x2="20"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-pulse"
            />
          </svg>

          {/* Minimalist Stroke Delivery Van */}
          <svg
            width="64"
            height="42"
            viewBox="0 0 64 42"
            fill="none"
            className="animate-truck-bounce text-[#0F172A]"
            aria-hidden="true"
          >
            {/* Cargo Box */}
            <rect
              x="4"
              y="7"
              width="34"
              height="24"
              rx="3"
              stroke="currentColor"
              strokeWidth="2.2"
              fill="#FFFFFF"
            />
            {/* Cabin */}
            <path
              d="M38 14H50.5C51.6 14 52.6 14.6 53.1 15.6L57.5 23.2C57.8 23.8 58 24.4 58 25.1V29C58 30.1 57.1 31 56 31H38V14Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
              fill="#FFFFFF"
            />
            {/* Cabin Window */}
            <path
              d="M42 18H49.8L52.8 23H42V18Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Package Detail inside Cargo */}
            <path
              d="M15 15H27M15 20H23"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.45"
            />
            {/* Rear Wheel */}
            <circle
              cx="16"
              cy="32"
              r="5.2"
              stroke="currentColor"
              strokeWidth="2.2"
              fill="#FAF9F6"
            />
            <circle cx="16" cy="32" r="1.6" fill="currentColor" />
            {/* Front Wheel */}
            <circle
              cx="47"
              cy="32"
              r="5.2"
              stroke="currentColor"
              strokeWidth="2.2"
              fill="#FAF9F6"
            />
            <circle cx="47" cy="32" r="1.6" fill="currentColor" />
          </svg>
        </div>

        {/* Road / Progress Track */}
        <div className="relative mt-0.5 h-[3px] w-full overflow-hidden rounded-full bg-slate-200">
          <div className="animate-road-progress h-full w-1/2 rounded-full bg-[#0F172A]" />
        </div>
      </div>

      {/* Label */}
      <p className="mt-3.5 text-xs font-bold tracking-wide text-slate-500">
        {isBn ? "লোড হচ্ছে..." : "Loading..."}
      </p>
    </div>
  );
}
