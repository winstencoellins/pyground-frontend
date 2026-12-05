"use client";

import { LessonsSkeleton } from "@/components/admin/skeletons";
import { useLoadingLabel } from "@/lib/loading-label";

export default function Loading() {
  return <LessonsSkeleton label={useLoadingLabel()} />;
}
