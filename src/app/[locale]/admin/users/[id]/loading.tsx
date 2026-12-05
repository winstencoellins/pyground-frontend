"use client";

import { UserSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <UserSkeleton label={useLoadingLabel()} />;
}
