import { useTranslations } from "next-intl";
import { MarketerSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <MarketerSkeleton label={useTranslations("App")("loading")} />;
}
