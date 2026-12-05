import { useTranslations } from "next-intl";
import { UserSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <UserSkeleton label={useTranslations("App")("loading")} />;
}
