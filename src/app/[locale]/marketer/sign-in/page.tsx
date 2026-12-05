import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { MarketerSignInForm } from "@/components/marketer/sign-in-form";
import { brand } from "@/config/brand";
import { Link, redirect } from "@/i18n/navigation";
import { getMarketer } from "@/lib/marketer";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/marketer/sign-in">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: `${t("signIn.title")} · ${t("title")}`, robots: { index: false } };
}

/** Partner sign-in: separate from the student one, with no sign-up (an admin makes an account a marketer). */
export default async function Page({ params }: PageProps<"/[locale]/marketer/sign-in">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const [t, { Auth, Marketer }] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer" }),
    getMessages({ locale }),
  ]);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* The ink panel, like the student sign-in, but it speaks to partners. */}
      <aside
        className="hidden flex-col justify-between p-10 text-white lg:flex"
        style={{ background: "var(--gradient-ink)" }}
      >
        <Mark label={t("brand")} />
        <div className="grid max-w-md gap-4">
          <h2 className="text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.035em]">{t("signIn.asideTitle")}</h2>
          <p className="text-white/70">{t("signIn.asideBody")}</p>
        </div>
        <span />
      </aside>
      <main className="flex flex-col px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <Mark label={t("brand")} small />
          </div>
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden /> {t("studentSite")}
          </Link>
        </div>
        <div className="mx-auto grid w-full max-w-[400px] flex-1 content-start pt-10 pb-6 sm:content-center sm:py-10">
          <NextIntlClientProvider messages={{ Auth, Marketer }}>
            {/* Reads the session: a signed-in marketer goes straight to the portal. */}
            <Suspense>
              <SkipIfMarketer locale={locale} />
            </Suspense>
            <MarketerSignInForm />
          </NextIntlClientProvider>
        </div>
      </main>
    </div>
  );
}

async function SkipIfMarketer({ locale }: { locale: Locale }) {
  if ((await getMarketer()).data) redirect({ href: "/marketer", locale });
  return null;
}

function Mark({ label, small = false }: { label: string; small?: boolean }) {
  return (
    <p className={`m-0 flex items-center gap-2.5 font-semibold tracking-tight ${small ? "text-[1.05rem]" : "text-lg"}`}>
      <span
        aria-hidden
        className={`grid place-items-center rounded-full font-mono font-semibold ${small ? "size-8 bg-foreground text-[0.72rem] text-background" : "size-9 bg-white text-[0.78rem] text-ink"}`}
      >
        py
      </span>
      {brand.name}
      <span
        className={`rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold ${small ? "bg-primary/10 text-primary-text" : "bg-ink-accent text-ink"}`}
      >
        {label}
      </span>
    </p>
  );
}
