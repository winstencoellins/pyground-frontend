"use client";

import { SkeletonForPath } from "@/components/admin/skeletons";
import { usePathname } from "@/i18n/navigation";

/** The current route's skeleton, shown while the layout checks the admin session (before the page's own loading). */
export function RouteSkeleton({ label }: { label: string }) {
  return <SkeletonForPath pathname={usePathname()} label={label} />;
}
