"use client";

import { ProgramSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <ProgramSkeleton label={useLoadingLabel()} />;
}
