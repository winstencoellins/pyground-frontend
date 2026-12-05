"use client";

import { MarketersSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <MarketersSkeleton label={useLoadingLabel()} />;
}
