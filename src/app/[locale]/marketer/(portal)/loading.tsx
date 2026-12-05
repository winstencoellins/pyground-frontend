import { useTranslations } from "next-intl";

/** Shown while a portal page loads (also on client navigations between them), under the portal header. */
export default function MarketerLoading() {
  const t = useTranslations("Marketer");
  return (
    <div role="status" className="grid gap-5">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden className="h-8 w-48 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
      <div aria-hidden className="h-64 animate-pulse rounded-[22px] border bg-card motion-reduce:animate-none" />
    </div>
  );
}
