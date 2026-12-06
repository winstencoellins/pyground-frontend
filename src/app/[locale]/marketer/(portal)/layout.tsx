import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PortalHeader } from "@/components/marketer/portal-header";
import { SignOutButton } from "@/components/marketer/sign-out-button";
import { Link, redirect } from "@/i18n/navigation";
import { getMarketer } from "@/lib/marketer";

type Locale = "id" | "en";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/marketer">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: { default: t("title"), template: `%s · ${t("title")} · Pyground` }, robots: { index: false } };
}

/** The partner portal: its own header, and only marketers get past the gate. */
export default async function MarketerLayout({ children, params }: LayoutProps<"/[locale]/marketer">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Marketer" });
  return (
    <>
      <PortalHeader />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 outline-none sm:px-6">
        <Suspense fallback={<p className="text-muted-foreground">{t("loading")}</p>}>
          <MarketerGate locale={locale}>{children}</MarketerGate>
        </Suspense>
      </main>
    </>
  );
}

/** The proxy bounced visitors without a cookie; this catches expired sessions and student accounts. */
async function MarketerGate({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [{ status }, t, common] = await Promise.all([
    getMarketer(),
    getTranslations({ locale, namespace: "Marketer" }),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  if (status === 401) redirect({ href: "/marketer/sign-in", locale });
  if (status !== 403) return children;
  return (
    <section className="mx-auto grid max-w-[34rem] gap-5 rounded-[22px] border bg-card p-6 sm:p-8">
      <div className="grid gap-2">
        <h1 className="text-[1.45rem] leading-tight font-semibold tracking-[-0.02em]">{t("notMarketer.title")}</h1>
        <p className="leading-relaxed text-muted-foreground">{t("notMarketer.body")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-[0.88rem] font-semibold text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
        >
          {t("notMarketer.dashboard")}
        </Link>
        <SignOutButton label={t("signOut")} question={common("signOutConfirm")} />
      </div>
    </section>
  );
}
