import { useTranslations } from "next-intl";
import { LessonsSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <LessonsSkeleton label={useTranslations("App")("loading")} />;
}
