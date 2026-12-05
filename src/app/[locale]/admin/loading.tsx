"use client";

import { OverviewSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <OverviewSkeleton label={useLoadingLabel()} />;
}
