"use client";

import dynamic from "next/dynamic";

const placeholder = (
  <div className="flex h-full min-h-40 w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
    Loading map...
  </div>
);

export const GamesMap = dynamic(() => import("./games-map"), { ssr: false, loading: () => placeholder });
export const LocationPicker = dynamic(() => import("./location-picker"), { ssr: false, loading: () => placeholder });
