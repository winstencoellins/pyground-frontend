import { Check, CreditCard, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { PassPrice } from "@/components/landing/pass-price";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { getPaymentMethodName } from "@/lib/payment-method";
import { getMe } from "@/lib/session";
import { cn } from "@/lib/utils";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/billing">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Billing" });
  return { title: t("title"), robots: { index: false } };
}

const statusStyle = {
  PAID: "bg-success/12 text-success",
  PENDING: "bg-muted text-foreground",
  FAILED: "bg-destructive/10 text-destructive",
  EXPIRED: "bg-muted text-muted-foreground",
  REFUNDED: "bg-muted text-muted-foreground",
} as const;

export default async function BillingPage({ params, searchParams }: PageProps<"/[locale]/billing">) {
  const locale = (await params).locale as Locale;
  // A share link like /billing?code=K7Q2MX-7K3QX prefills (and checks) the promo code.
  const { code } = await searchParams;
  const [t, tp, method, format, me, orders] = await Promise.all([
    getTranslations({ locale, namespace: "Billing" }),
    getTranslations({ locale, namespace: "Pricing" }),
    getPaymentMethodName(locale),
    getFormatter({ locale }),
    getMe(),
    (await serverApi()).api.payments.orders.get(),
  ]);
  const date = (d: Date | string) => format.dateTime(new Date(d), { dateStyle: "long", timeZone: "Asia/Jakarta" });
  const accessUntil = me?.accessUntil ? new Date(me.accessUntil) : null;
  const active = accessUntil !== null && accessUntil > new Date();
  const status =
    me?.role === "ADMIN"
      ? t("statusAdmin")
      : active
        ? t("statusActive", { date: date(accessUntil) })
        : accessUntil
          ? t("statusExpired", { date: date(accessUntil) })
          : t("statusFree");
  const state = me?.role === "ADMIN" ? "admin" : active ? "active" : accessUntil ? "expired" : "free";
  const daysLeft = active ? Math.ceil((accessUntil.getTime() - new Date().getTime()) / 86_400_000) : 0;
  const list = orders.data ?? [];
  const paid = list.filter((o) => o.status === "PAID");
  // An order whose Snap page can still be paid (newest first, so the latest one).
  const open = list.find((o) => o.status === "PENDING" && o.paymentUrl);
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
  const badge = (o: (typeof list)[number]) =>
    o.status === "PENDING" ? (
      // A pending order (e.g. a virtual account not paid yet) links back to its status page.
      <Link
        href={`/payment/result?orderId=${o.orderId}`}
        className={cn(
          "rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold whitespace-nowrap underline-offset-2 hover:underline",
          statusStyle.PENDING,
        )}
      >
        {t("status.PENDING")} →
      </Link>
    ) : (
      <span
        className={cn(
          "rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold whitespace-nowrap",
          statusStyle[o.status],
        )}
      >
        {t(`status.${o.status}`)}
      </span>
    );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="grid gap-1">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{t("title")}</h1>
        <p className="text-muted-foreground">{t("body")}</p>
      </header>

      {open?.paymentUrl && (
        <section
          aria-labelledby="unfinished-title"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-highlight/50 bg-highlight/10 p-5 sm:px-6"
        >
          <div className="grid gap-1">
            <h2 id="unfinished-title" className="font-semibold">
              {t("unfinished.title")}
            </h2>
            <p className="text-[0.92rem] text-muted-foreground">
              {t("unfinished.body", {
                amount: rupiah(open.amount),
                date: format.dateTime(new Date(open.payUntil), {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Jakarta",
                }),
              })}
            </p>
          </div>
          <a
            href={open.paymentUrl}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-[0.92rem] font-semibold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            <CreditCard className="size-4" aria-hidden /> {t("unfinished.continue")}
          </a>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label={t("statAccess")}>
          <dd className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em]">{t(`accessState.${state}`)}</dd>
          {/* Active: the days-left card already says until when. */}
          {!active && <dd className="text-[0.82rem] text-muted-foreground">{status}</dd>}
        </Stat>
        <Stat label={t("statDaysLeft")}>
          <dd className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
            {active ? t("daysLeft", { count: daysLeft }) : "—"}
          </dd>
          {active && (
            <dd className="text-[0.82rem] text-muted-foreground">{t("untilDate", { date: date(accessUntil) })}</dd>
          )}
        </Stat>
        <Stat label={t("statPaid")} className="max-sm:col-span-2">
          <dd className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
            {rupiah(paid.reduce((n, o) => n + o.amount, 0))}
          </dd>
          <dd className="text-[0.82rem] text-muted-foreground">{t("paidCount", { count: paid.length })}</dd>
        </Stat>
      </dl>

      {/* The one action on this page, in the dashboard's resume band. */}
      <section
        aria-labelledby="pass-title"
        className="grid gap-6 rounded-[22px] bg-band bg-[image:var(--gradient-band)] p-6 text-band-foreground sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
      >
        <div className="grid gap-4">
          <div className="grid gap-2">
            <h2 id="pass-title" className="text-[1.45rem] leading-tight font-semibold tracking-[-0.02em]">
              {t("passName")}
            </h2>
            <p className="flex items-baseline gap-1.5">
              <b className="text-[2.4rem] leading-none font-semibold tracking-tight tabular-nums">
                <Suspense
                  fallback={
                    <span className="inline-block h-[0.8em] w-[4.5em] animate-pulse rounded-lg bg-band-foreground/15" />
                  }
                >
                  <PassPrice locale={locale} fallback={tp("pass.priceFallback")} />
                </Suspense>
              </b>
              <span className="text-sm text-band-muted">{t("period")}</span>
            </p>
          </div>
          <ul className="grid gap-2 text-[0.92rem] sm:grid-cols-2 sm:gap-x-6">
            {(tp.raw("pass.features") as string[]).map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden /> {f}
              </li>
            ))}
          </ul>
          {active && <p className="text-[0.88rem] text-band-muted">{t("extendNote")}</p>}
        </div>
        {me?.role !== "ADMIN" && (
          <CheckoutButton
            onBand
            label={active ? t("extend") : t("buy")}
            labels={{ redirecting: t("redirecting"), failed: t("checkoutFailed") }}
            locale={locale}
            initialCode={typeof code === "string" ? code.slice(0, 40) : undefined}
            code={{
              label: t("code.label"),
              placeholder: t("code.placeholder"),
              apply: t("code.apply"),
              checking: t("code.checking"),
              remove: t("code.remove"),
              applied: t.raw("code.applied") as string,
              referral: t.raw("code.referral") as string,
              listPrice: t("code.listPrice"),
              newPrice: t("code.newPrice"),
              saving: t.raw("code.saving") as string,
              errors: {
                CODE_INVALID: t("code.errors.CODE_INVALID"),
                CODE_EXPIRED: t("code.errors.CODE_EXPIRED"),
                CODE_OWN: t("code.errors.CODE_OWN"),
                CODE_FIRST_ONLY: t("code.errors.CODE_FIRST_ONLY"),
                CODE_ATTRIBUTED: t("code.errors.CODE_ATTRIBUTED"),
                RATE_LIMITED: t("code.errors.RATE_LIMITED"),
                UNKNOWN: t("code.errors.UNKNOWN"),
              },
            }}
          />
        )}
      </section>
      <p className="-mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.85rem] text-muted-foreground">
        <span>{tp("methods")}</span>
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-4 shrink-0" aria-hidden /> {t("processedBy")}
        </span>
      </p>

      <section aria-labelledby="orders-title" className="grid gap-4">
        <h2 id="orders-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
          {t("ordersTitle")}
        </h2>
        {list.length === 0 ? (
          <p className="text-muted-foreground">{t("noOrders")}</p>
        ) : (
          <>
            {/* Phones: one card per order, status first; tablets and up: the table. */}
            <ul className="grid gap-3 sm:hidden">
              {list.map((o) => (
                <li key={o.orderId} className="grid gap-1.5 rounded-2xl border bg-card px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold tabular-nums">{rupiah(o.amount)}</span>
                    {badge(o)}
                  </div>
                  <p className="text-[0.85rem] text-muted-foreground">
                    {date(o.paidAt ?? o.createdAt)}
                    {o.paymentType && <span> · {method(o.paymentType)}</span>}
                  </p>
                  <p className="font-mono text-[0.75rem] break-all text-muted-foreground">{o.orderId}</p>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-2xl border bg-card sm:block">
              <table className="w-full min-w-[560px] border-collapse text-left text-[0.9rem]">
                <thead>
                  <tr className="border-b bg-muted/60 text-[0.8rem] text-muted-foreground">
                    <th className="px-4 py-2.5 font-semibold">{t("colDate")}</th>
                    <th className="px-4 py-2.5 font-semibold">{t("colOrder")}</th>
                    <th className="px-4 py-2.5 font-semibold">{t("colAmount")}</th>
                    <th className="px-4 py-2.5 font-semibold">{t("colMethod")}</th>
                    <th className="px-4 py-2.5 font-semibold">{t("colStatus")}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((o) => (
                    <tr key={o.orderId} className="border-b last:border-0">
                      <td className="px-4 py-3 whitespace-nowrap">{date(o.paidAt ?? o.createdAt)}</td>
                      <td className="px-4 py-3 font-mono text-[0.8rem] whitespace-nowrap">{o.orderId}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">{rupiah(o.amount)}</td>
                      <td className="px-4 py-3">{method(o.paymentType)}</td>
                      <td className="px-4 py-3">{badge(o)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function Stat({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid content-start gap-2 rounded-[18px] border bg-card p-4 sm:px-5", className)}>
      <dt className="text-[0.85rem] text-muted-foreground">{label}</dt>
      {children}
    </div>
  );
}
