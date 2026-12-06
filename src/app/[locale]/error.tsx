"use client";

import { RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { ErrorScreen, errorPill } from "@/components/error-screen";

/**
 * A page under /[locale] crashed. The digest is the id in the server logs (Server Component errors only), so a user
 * who reports it gives us something to search for. Strings: the ErrorPage messages the root layout provides.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("ErrorPage");
  const locale = useLocale();
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
  useEffect(() => console.error(error), [error]);
  return (
    <ErrorScreen
      home={`/${locale}`}
      code="500"
      title={t("crash.title")}
      body={t("crash.body")}
      actions={
        <>
          <button type="button" onClick={retry} className={errorPill.primary}>
            <RotateCcw className="size-4" aria-hidden /> {t("crash.retry")}
          </button>
          {/* A plain <a>: a full load, in case what broke lives in the client-side state. */}
          <a href={`/${locale}`} className={errorPill.secondary}>
            {t("home")}
          </a>
        </>
      }
      note={
        digest && (
          <p className="font-mono text-[0.8rem] text-muted-foreground">
            {t("crash.reference")}: {digest}
          </p>
        )
      }
    />
  );
}
