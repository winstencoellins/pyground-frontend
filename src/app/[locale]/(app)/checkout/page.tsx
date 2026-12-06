import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { PassPrice } from "@/components/landing/pass-price";
import { Link, redirect } from "@/i18n/navigation";
import { getPaymentMethodName, METHOD_GROUPS, METHOD_LOGO } from "@/lib/payment-method";
import { getMe } from "@/lib/session";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/checkout">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Checkout" });
  return { title: t("title"), robots: { index: false } };
}

/** Our payment page: promo code + method, then DOKU Checkout opens that one method. /checkout?code=… prefills. */
export default async function CheckoutPage({ params, searchParams }: PageProps<"/[locale]/checkout">) {
  const locale = (await params).locale as Locale;
  const { code } = await searchParams;
  const [t, tb, tp, method, me] = await Promise.all([
    getTranslations({ locale, namespace: "Checkout" }),
    getTranslations({ locale, namespace: "Billing" }),
    getTranslations({ locale, namespace: "Pricing" }),
    getPaymentMethodName(locale),
    getMe(),
  ]);
  // Admins already have every lesson; there's nothing for them to buy.
  if (me?.role === "ADMIN") redirect({ href: "/billing", locale });
  const active = me?.accessUntil ? new Date(me.accessUntil) > new Date() : false;
  const groups = Object.keys(METHOD_GROUPS) as (keyof typeof METHOD_GROUPS)[];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="grid gap-3">
        <Link
          href="/billing"
          className="flex w-fit items-center gap-1.5 rounded-full text-[0.88rem] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden /> {t("back")}
        </Link>
        <div className="grid gap-1">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{t("title")}</h1>
          <p className="text-muted-foreground">{t("body")}</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <section className="rounded-[22px] border bg-card/60 p-5 sm:p-7">
          <CheckoutButton
            label={t("pay")}
            labels={{ redirecting: tb("redirecting"), failed: tb("checkoutFailed") }}
            locale={locale}
            initialCode={typeof code === "string" ? code.slice(0, 40) : undefined}
            methods={{
              legend: t("methodTitle"),
              groups: Object.fromEntries(groups.map((g) => [g, t(`groups.${g}`)])) as Record<
                (typeof groups)[number],
                string
              >,
              options: Object.fromEntries(
                groups.map((g) => [
                  g,
                  METHOD_GROUPS[g].map((id) => ({
                    id,
                    name: method(id),
                    logo: METHOD_LOGO[id],
                    ...(id === "VIRTUAL_ACCOUNT_DOKU" && { hint: t("dokuHint") }),
                  })),
                ]),
              ) as never,
            }}
            code={{
              label: tb("code.label"),
              placeholder: tb("code.placeholder"),
              apply: tb("code.apply"),
              checking: tb("code.checking"),
              remove: tb("code.remove"),
              applied: tb.raw("code.applied") as string,
              referral: tb.raw("code.referral") as string,
              listPrice: tb("code.listPrice"),
              newPrice: tb("code.newPrice"),
              saving: tb.raw("code.saving") as string,
              errors: {
                CODE_INVALID: tb("code.errors.CODE_INVALID"),
                CODE_EXPIRED: tb("code.errors.CODE_EXPIRED"),
                CODE_OWN: tb("code.errors.CODE_OWN"),
                CODE_FIRST_ONLY: tb("code.errors.CODE_FIRST_ONLY"),
                CODE_ATTRIBUTED: tb("code.errors.CODE_ATTRIBUTED"),
                RATE_LIMITED: tb("code.errors.RATE_LIMITED"),
                UNKNOWN: tb("code.errors.UNKNOWN"),
              },
            }}
          />
        </section>

        <aside
          aria-labelledby="summary-title"
          className="grid gap-5 rounded-[22px] bg-band bg-[image:var(--gradient-band)] p-6 text-band-foreground lg:sticky lg:top-6"
        >
          <h2 id="summary-title" className="text-[0.88rem] font-semibold text-band-muted">
            {t("summary")}
          </h2>
          <div className="grid gap-1">
            <p className="text-[1.2rem] font-semibold tracking-[-0.02em]">{tb("passName")}</p>
            {active && <p className="text-[0.85rem] text-band-muted">{tb("extendNote")}</p>}
          </div>
          <ul className="grid gap-2 text-[0.9rem]">
            {(tp.raw("pass.features") as string[]).map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden /> {f}
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between gap-3 border-t border-band-foreground/20 pt-4">
            <span className="text-[0.92rem]">{t("total")}</span>
            <b className="text-[1.6rem] leading-none font-semibold tabular-nums">
              <Suspense
                fallback={
                  <span className="inline-block h-[0.8em] w-[4.5em] animate-pulse rounded-lg bg-band-foreground/15" />
                }
              >
                <PassPrice locale={locale} fallback={tp("pass.priceFallback")} />
              </Suspense>
            </b>
          </p>
          <p className="text-[0.82rem] text-band-muted">{t("note")}</p>
          <p className="flex items-center gap-1.5 text-[0.82rem] text-band-muted">
            <ShieldCheck className="size-4 shrink-0" aria-hidden /> {tb("processedBy")}
          </p>
        </aside>
      </div>
    </div>
  );
}
