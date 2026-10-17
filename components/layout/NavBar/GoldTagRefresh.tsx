"use client";

import { revalidateGoldPrice } from "@/actions/serverActions";
import { formatArabicTime } from "@/utils/formatters";
import Image from "next/image";
import { useState, useTransition } from "react";

interface RefreshProps {
  initialTime?: string;
}
export default function GoldTagRefresh({ initialTime }: RefreshProps) {
  const [isPending, startTransition] = useTransition();
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialTime || new Date().toISOString(),
  );

  const handleRefresh = () => {
    startTransition(async () => {
      const res = await revalidateGoldPrice();
      if (res?.updatedAt) {
        setLastUpdated(res.updatedAt);
      }
    });
  };

  return (
    <div className="flex items-center">
      <button
        onClick={handleRefresh}
        disabled={isPending}
        className={`w-7 ${isPending && "opacity-75 animate-pulse cursor-not-allowed"}`}>
        <Image alt="refresh" src="/icons/refresh.svg" width={17} height={17} />
      </button>
      <p className="text-sm font-medium text-secondary">
        آخر تحديث {formatArabicTime(lastUpdated)}
      </p>
    </div>
  );
}
