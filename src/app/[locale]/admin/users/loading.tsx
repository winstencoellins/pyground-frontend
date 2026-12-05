import { useTranslations } from "next-intl";
import { UsersSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <UsersSkeleton label={useTranslations("App")("loading")} />;
}
