import { useTranslations } from "next-intl";
import { MarketersSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <MarketersSkeleton label={useTranslations("App")("loading")} />;
}
