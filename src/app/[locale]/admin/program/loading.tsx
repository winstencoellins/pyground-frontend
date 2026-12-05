import { useTranslations } from "next-intl";
import { ProgramSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ProgramSkeleton label={useTranslations("App")("loading")} />;
}
