import { useLocale, useTranslations } from "next-intl";
import { ErrorScreen, errorPill } from "@/components/error-screen";
import { Link } from "@/i18n/navigation";

/** 404 for notFound() anywhere under /[locale], and for unknown URLs (see [...rest]/page.tsx). */
export default function NotFound() {
  const t = useTranslations("ErrorPage");
  const locale = useLocale();
  return (
    <ErrorScreen
      home={`/${locale}`}
      code="404"
      title={t("notFound.title")}
      body={t("notFound.body")}
      actions={
        <>
          <Link href="/" className={errorPill.primary}>
            {t("home")}
          </Link>
          <Link href="/dashboard" className={errorPill.secondary}>
            {t("notFound.dashboard")}
          </Link>
        </>
      }
    />
  );
}
