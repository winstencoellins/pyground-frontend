import { useTranslations } from "next-intl";
import { OverviewSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <OverviewSkeleton label={useTranslations("App")("loading")} />;
}
