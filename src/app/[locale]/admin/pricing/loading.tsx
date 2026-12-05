"use client";

import { PricingSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <PricingSkeleton label={useLoadingLabel()} />;
}
