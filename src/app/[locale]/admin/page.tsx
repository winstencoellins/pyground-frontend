import { ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { TickStrip } from "@/components/admin/tick-strip";
import { DateRange } from "@/components/admin/date-range";
import { Card, Chip, orderTone, PageHeader } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";
const DAY = 86_400_000;
const MAX_DAYS = 366;
/** A real calendar date in YYYY-MM-DD, or undefined. */
const dateParam = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v)
    ? v
    : undefined;
const shift = (d: string, days: number) =>
  new Date(Date.parse(`${d}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

export async function generateMetadata({ params }: PageProps<"/[locale]/admin">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.overview") };
}

/**
 * The admin's first screen answers two questions: how are sales going (the strip and its figures), and is
 * anything waiting on me (the rail). Below, the latest orders and the marketers, each a tap from its full page.
 */
export default async function AdminOverview({ params, searchParams }: PageProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  // Whatever the URL says, ask for a range the API accepts: ends in order, at most a year long.
  let from = dateParam(sp.from);
  let to = dateParam(sp.to);
  if (from && to && from > to) [from, to] = [to, from];
  if (from && to && Date.parse(to) - Date.parse(from) >= MAX_DAYS * DAY) from = shift(to, -(MAX_DAYS - 1));
  if (from && !to) to = shift(from, 29);
  const api = (await serverApi()).api.admin;
  const [t, a, format, stats, attention, orders, marketers] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getTranslations({ locale, namespace: "Admin.home" }),
    getFormatter({ locale }),
    api.stats.get({ query: { from, to } }),
    api.attention.get(),
    api.orders.get({ query: { page: 1, limit: 6 } }),
    api.marketers.get({ query: { owing: true, limit: 6 } }),
  ]);
  if (stats.error) throw new Error(`admin stats failed: ${stats.error.status}`);
  // Eden turns date-like strings into Date objects; back to "YYYY-MM-DD" (UTC midnight, so the same day).
  const ymd = (d: Date | string) => new Date(d).toISOString().slice(0, 10);
  const s = { ...stats.data, from: ymd(stats.data.from), to: ymd(stats.data.to) };
  const days = s.days;
  const today = ymd(stats.data.today);
  const range = format.dateTimeRange(new Date(`${s.from}T00:00:00+07:00`), new Date(`${s.to}T00:00:00+07:00`), {
    day: "numeric",
    month: "short",
    year: s.from.slice(0, 4) === s.to.slice(0, 4) && s.to.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "Asia/Jakarta",
  });
  const number = (n: number) => n.toLocaleString(locale === "id" ? "id-ID" : "en-US");
  const rupiah = (n: number) => `Rp${number(n)}`;

  const prev = s.revenue.previousWindow;
  const pct = prev > 0 ? Math.round(((s.revenue.window - prev) / prev) * 100) : null;
  const delta =
    pct === null
      ? { text: a("noPrev", { days }), tone: "text-muted-foreground" }
      : pct > 0
        ? { text: a("up", { pct, days }), tone: "text-success" }
        : pct < 0
          ? { text: a("down", { pct: -pct, days }), tone: "text-destructive" }
          : { text: a("flat", { days }), tone: "text-muted-foreground" };
  const referred = s.revenue.daily.reduce((n, d) => n + d.referred, 0);

  const strip = s.revenue.daily.map((d) => ({
    date: ymd(d.date),
    amount: d.amount,
    orders: d.orders,
    referred: d.referred,
    note: [
      a("readout", { orders: d.orders }),
      ...(d.referred ? [a("readoutReferred", { count: d.referred })] : []),
    ].join(" · "),
  }));

  return (
    <>
      <PageHeader title={t("nav.overview")}>
        <DateRange
          // A new range from the URL (Apply, or the reset link) starts the pickers over.
          key={`${s.from}_${s.to}`}
          from={s.from}
          to={s.to}
          max={today}
          chosen={Boolean(from || to)}
          resetHref="/admin"
          locale={locale}
          labels={{
            prevMonth: a("rangeForm.prevMonth"),
            nextMonth: a("rangeForm.nextMonth"),
            legend: a("rangeForm.legend"),
            from: a("rangeForm.from"),
            to: a("rangeForm.to"),
            apply: a("rangeForm.apply"),
            reset: a("rangeForm.reset"),
          }}
        />
      </PageHeader>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="sales-now" className="grid gap-6 rounded-[22px] border bg-card p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="grid gap-1.5">
              <h2 id="sales-now" className="text-[0.85rem] text-muted-foreground">
                {a("revenue", { range })}
              </h2>
              <p className="text-[2.1rem] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[2.6rem]">
                {rupiah(s.revenue.window)}
              </p>
              <p className={`text-[0.85rem] font-medium ${delta.tone}`}>{delta.text}</p>
            </div>
            <dl className="grid grid-cols-3 border-t pt-4 lg:border-t-0 lg:pt-0">
              {[
                {
                  label: a("paidOrders"),
                  value: number(s.revenue.windowOrders),
                  note: referred ? a("viaCode", { count: referred }) : null,
                },
                {
                  label: a("newUsers"),
                  value: number(s.users.newInWindow),
                  note: a("ofTotal", { total: number(s.users.total) }),
                },
                { label: a("activePasses"), value: number(s.users.activePasses), note: null },
              ].map((k, i) => (
                <div
                  key={k.label}
                  className={`grid content-start gap-1 px-3 sm:px-5 ${i ? "border-l" : "pl-0 sm:pl-0 lg:border-l lg:pl-5"}`}
                >
                  <dt className="text-[0.78rem] text-muted-foreground">{k.label}</dt>
                  <dd className="text-[1.25rem] leading-tight font-semibold tabular-nums">{k.value}</dd>
                  {k.note && <dd className="text-[0.75rem] text-muted-foreground">{k.note}</dd>}
                </div>
              ))}
            </dl>
          </div>
          <TickStrip
            days={strip}
            locale={locale}
            labels={{
              title: a("strip"),
              hint: a("stripHint"),
              empty: t("chartEmpty"),
              referred: a("legendReferred"),
              showTable: t("showTable"),
              date: t("colDate"),
              revenue: t("colRevenue"),
              orders: t("colOrders"),
            }}
          />
        </section>

        <section aria-labelledby="needs-you" className="grid content-start gap-3">
          <h2 id="needs-you" className="text-[1rem] font-semibold">
            {a("attention")}
          </h2>
          <Attention data={attention.data} a={a} rupiah={rupiah} />
        </section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card title={a("salesTitle")} aside={<LaneLink href="/admin/orders">{a("allOrders")}</LaneLink>}>
          {!orders.data || orders.data.orders.length === 0 ? (
            <p className="border-t px-4 py-8 text-center text-[0.9rem] text-muted-foreground sm:px-5">
              {a("noOrders")}
            </p>
          ) : (
            <ul>
              {orders.data.orders.map((o) => (
                <li
                  key={o.orderId}
                  className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t px-4 py-3 hover:bg-muted/40 sm:px-5"
                >
                  <Link
                    href={`/admin/users/${o.user.id}`}
                    className="truncate text-[0.9rem] font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-4 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {o.user.name}
                  </Link>
                  <span className="text-right text-[0.9rem] font-semibold tabular-nums">{rupiah(o.amount)}</span>
                  <span className="truncate text-[0.8rem] text-muted-foreground tabular-nums">
                    {format.relativeTime(new Date(o.createdAt))}
                    {o.code && (
                      <>
                        {" "}
                        · <span className="font-mono [font-variant-ligatures:none]">{o.code}</span>
                      </>
                    )}
                  </span>
                  <span className="justify-self-end">
                    <Chip tone={orderTone[o.status]}>{t(`status.${o.status}`)}</Chip>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <MarketerLane data={marketers.data} a={a} rupiah={rupiah} />
      </div>
    </>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<"Admin.home">>>;
type Api = Awaited<ReturnType<typeof serverApi>>["api"]["admin"];

/** What waits on the admin, most urgent first: money owed to people, then possible fraud, then stuck buyers. */
function Attention({
  data,
  a,
  rupiah,
}: {
  data: Awaited<ReturnType<Api["attention"]["get"]>>["data"];
  a: T;
  rupiah: (n: number) => string;
}) {
  if (!data) return null;
  const items = [
    ...data.payouts.map((p) => ({
      href: `/admin/marketers/${p.id}`,
      text: a("payout", { name: p.name }),
      figure: rupiah(p.amount),
    })),
    ...(data.openFlags ? [{ href: "/admin/program", text: a("flags", { count: data.openFlags }), figure: null }] : []),
    ...(data.failedPayments
      ? [{ href: "/admin/orders?status=FAILED", text: a("failed", { count: data.failedPayments }), figure: null }]
      : []),
    ...(data.stuckPayments
      ? [{ href: "/admin/orders?status=PENDING", text: a("stuck", { count: data.stuckPayments }), figure: null }]
      : []),
  ];
  if (items.length === 0)
    return (
      <p className="rounded-[22px] border border-dashed px-5 py-8 text-center text-[0.9rem] text-muted-foreground">
        {a("clear")}
      </p>
    );
  return (
    <ul className="grid gap-2">
      {items.map((i) => (
        <li key={i.href + i.text}>
          <Link
            href={i.href}
            className="group flex items-center gap-3 rounded-[18px] border bg-card px-4 py-3 outline-none hover:border-foreground/30 focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full bg-highlight ring-1 ring-highlight-foreground/25"
            />
            <span className="grid min-w-0 flex-1">
              <span className="text-[0.88rem] leading-snug font-medium">{i.text}</span>
              {i.figure && <span className="text-[0.8rem] text-muted-foreground tabular-nums">{i.figure}</span>}
            </span>
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The marketers with money waiting first, then by buyers: who to pay and who is selling. */
function MarketerLane({
  data,
  a,
  rupiah,
}: {
  data: Awaited<ReturnType<Api["marketers"]["get"]>>["data"];
  a: T;
  rupiah: (n: number) => string;
}) {
  // The server sends only marketers with commission waiting, most owed first (6 of them).
  const top = data?.marketers ?? [];
  return (
    <Card title={a("partnersTitle")} aside={<LaneLink href="/admin/marketers">{a("allMarketers")}</LaneLink>}>
      {!data || data.allCount === 0 ? (
        <p className="border-t px-4 py-8 text-center text-[0.9rem] text-muted-foreground sm:px-5">{a("noMarketers")}</p>
      ) : (
        <>
          <p className="flex items-baseline justify-between gap-4 border-t bg-muted/40 px-4 py-2.5 text-[0.85rem] sm:px-5">
            <span className="text-muted-foreground">{a("owed")}</span>
            <span className="font-semibold tabular-nums">{rupiah(data.owedTotal)}</span>
          </p>
          {top.length === 0 && (
            <p className="border-t px-4 py-6 text-center text-[0.9rem] text-muted-foreground sm:px-5">{a("noOwed")}</p>
          )}
          <ul>
            {top.map((m) => (
              <li
                key={m.id}
                className="relative grid grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-x-4 border-t px-4 py-3 hover:bg-muted/40 sm:px-5"
              >
                <span className="grid min-w-0">
                  <Link
                    href={`/admin/marketers/${m.id}`}
                    className="truncate text-[0.9rem] font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-4 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {m.user.name}
                  </Link>
                  <span className="truncate text-[0.8rem] text-muted-foreground">
                    <span className="font-mono">{m.handle}</span> ·{" "}
                    {m.earnings.buyers ? a("buyers", { count: m.earnings.buyers }) : a("noBuyers")}
                  </span>
                </span>
                <span
                  className={`text-right text-[0.9rem] tabular-nums ${m.earnings.payable ? "font-semibold text-primary-text" : "text-muted-foreground"}`}
                >
                  {rupiah(m.earnings.payable)}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

function LaneLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-full text-[0.82rem] font-semibold text-primary-text underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50"
    >
      {children}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}
