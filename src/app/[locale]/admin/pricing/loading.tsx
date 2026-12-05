import { useTranslations } from "next-intl";
import { PricingSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <PricingSkeleton label={useTranslations("App")("loading")} />;
}
