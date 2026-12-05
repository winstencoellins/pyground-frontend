"use client";

import { UsersSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <UsersSkeleton label={useLoadingLabel()} />;
}
