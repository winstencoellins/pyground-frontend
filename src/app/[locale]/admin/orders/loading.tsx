import { useTranslations } from "next-intl";
import { OrdersSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <OrdersSkeleton label={useTranslations("App")("loading")} />;
}
