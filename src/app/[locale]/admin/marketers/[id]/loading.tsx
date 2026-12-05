"use client";

import { MarketerSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <MarketerSkeleton label={useLoadingLabel()} />;
}
