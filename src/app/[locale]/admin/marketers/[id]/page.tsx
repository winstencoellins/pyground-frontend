import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { Pager, qs } from "@/components/admin/pager";
import { CopyCode, MarketerActions, ResendInvite, PayoutForm, TierForm } from "@/components/admin/marketer-forms";
import { TickStrip } from "@/components/admin/tick-strip";
import { BackLink, Card, Chip, orderTone, PageHeader, type Tone } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";
const commissionTone: Record<"PENDING" | "PAYABLE" | "PAID" | "VOID", Tone> = {
  PENDING: "neutral",
  PAYABLE: "teal",
  PAID: "success",
  VOID: "quiet",
};
const link =
  "rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/marketers/[id]">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.marketers") };
}

export default async function AdminMarketer({ params, searchParams }: PageProps<"/[locale]/admin/marketers/[id]">) {
  const { locale: l, id } = await params;
  const sp = await searchParams;
  const pageOf = (v: unknown) => Math.max(1, Math.floor(Number(v)) || 1);
  const buyersPage = pageOf(sp.buyers);
  const payoutsPage = pageOf(sp.payouts);
  const locale = l as Locale;
  const api = await serverApi();
  const [t, a, h, format, res, funnelRes] = await Promise.all([
    getTranslations({ locale, namespace: "Admin.marketers" }),
    getTranslations({ locale, namespace: "Admin" }),
    getTranslations({ locale, namespace: "Admin.home" }),
    getFormatter({ locale }),
    api.api.admin.marketers({ id }).get({ query: { buyersPage, payoutsPage } }),
    api.api.admin.marketers.funnel.get({ query: { days: 30 } }),
  ]);
  // 422: an id longer than any real one.
  const status = res.error?.status as number | undefined;
  if (status === 404 || status === 422) notFound();
  if (res.error) throw new Error(`admin marketer failed: ${res.error.status}`);
  const m = res.data;
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
  const dateTime = (d: Date | string) =>
    format.dateTime(new Date(d), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
  const time = (d: Date | string) => format.dateTime(new Date(d), { timeStyle: "short", timeZone: "Asia/Jakarta" });
  const e = m.earnings;
  // Each list pages on its own; the link keeps the other list's page.
  const pager = (list: "buyers" | "payouts", page: number, total: number) =>
    total > m.pageSize && (
      <div className="border-t px-4 py-3 sm:px-5">
        <Pager
          page={page}
          limit={m.pageSize}
          total={total}
          scroll={false}
          href={(p) =>
            `/admin/marketers/${m.id}${qs({ buyers: list === "buyers" ? p : sp.buyers ? buyersPage : undefined, payouts: list === "payouts" ? p : sp.payouts ? payoutsPage : undefined })}`
          }
          labels={{ prev: a("prev"), next: a("next"), summary: a.raw("pageOf") as string }}
        />
      </div>
    );
  const funnel = funnelRes.data?.marketers.find((f) => f.id === m.id);
  const num = (n: number) => n.toLocaleString(locale === "id" ? "id-ID" : "en-US");
  // Each step with its conversion from the step before (the first and the last two aren't a chain).
  const steps = funnel
    ? ([
        ["clicks", funnel.clicks, null],
        ["signups", funnel.signups, funnel.clicks],
        ["finishedStage1", funnel.finishedStage1, funnel.signups],
        ["firstPayments", funnel.firstPayments, funnel.signups],
        ["activeStudents", funnel.activeStudents, null],
        ["refunds", funnel.refunds, null],
      ] as const)
    : [];

  return (
    <>
      <BackLink href="/admin/marketers">{a("nav.marketers")}</BackLink>
      <PageHeader
        title={m.user.name}
        meta={
          <>
            <span className="font-mono font-semibold text-foreground">{m.handle}</span> ·{" "}
            <Link href={`/admin/users/${m.user.id}`} className={`${link} font-normal text-primary-text`}>
              {m.user.email}
            </Link>{" "}
            · {t("since", { date: dateTime(m.createdAt) })}
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone={m.active ? "success" : "quiet"}>{m.active ? t("active") : t("inactive")}</Chip>
          <MarketerActions
            id={m.id}
            active={m.active}
            labels={{
              activate: t("activate"),
              deactivate: t("deactivate"),
              reset: t("reset"),
              resetConfirm: t("resetConfirm"),
              deactivateConfirm: t("deactivateConfirm"),
              failed: t("failed"),
            }}
          />
        </div>
      </PageHeader>
      {!m.hasPassword && (
        <ResendInvite
          id={m.id}
          labels={{
            note: t("noPassword"),
            resend: t("resendInvite"),
            sent: t("resendSent"),
            failed: t("resendFailed"),
          }}
        />
      )}

      <section aria-labelledby="earnings" className="grid gap-6 rounded-[22px] border bg-card p-4 sm:p-6">
        <h2 id="earnings" className="sr-only">
          {t("earningsTitle")}
        </h2>
        <dl className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
          {(
            [
              [t("buyers"), num(e.buyers), null],
              [t("pending"), rupiah(e.pending), t("pendingNote")],
              [t("payable"), rupiah(e.payable), t("payableNote")],
              [t("paid"), rupiah(e.paid), null],
            ] as const
          ).map(([k, v, note], i) => (
            <div
              key={k}
              className={`grid content-start gap-1 px-4 first:pl-0 sm:px-5 ${i % 2 ? "border-l" : ""} ${i === 2 ? "pl-0 sm:border-l sm:pl-5" : ""}`}
            >
              <dt className="text-[0.8rem] text-muted-foreground">{k}</dt>
              <dd
                className={`text-[1.45rem] leading-tight font-semibold tabular-nums ${i === 2 && e.payable > 0 ? "text-primary-text" : ""}`}
              >
                {v}
              </dd>
              {note && <dd className="text-[0.75rem] text-muted-foreground">{note}</dd>}
            </div>
          ))}
        </dl>
        <TickStrip
          days={m.daily.map((d) => ({
            date: new Date(d.date).toISOString().slice(0, 10),
            amount: d.amount,
            orders: d.orders,
            referred: d.referred,
            note: [
              h("readout", { orders: d.orders }),
              ...(d.referred ? [t("readoutNew", { count: d.referred })] : []),
            ].join(" · "),
          }))}
          locale={locale}
          labels={{
            title: t("stripTitle"),
            hint: h("stripHint"),
            empty: a("chartEmpty"),
            referred: t("stripReferred"),
            showTable: a("showTable"),
            date: a("colDate"),
            revenue: a("colRevenue"),
            orders: a("colOrders"),
          }}
        />
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid min-w-0 gap-6">
          {steps.length > 0 && (
            <Card title={t("funnelTitle")} aside={t("funnelPeriod")}>
              <ol className="grid grid-cols-2 border-t sm:grid-cols-3">
                {steps.map(([key, value, from]) => (
                  <li key={key} className="grid content-start gap-1 border-b px-4 py-4 sm:px-5">
                    <span className="text-[0.8rem] text-muted-foreground">{t(`funnel.${key}`)}</span>
                    <span className="text-[1.45rem] leading-none font-semibold tabular-nums">{num(value)}</span>
                    {from !== null && from > 0 && (
                      <span className="text-[0.8rem] text-muted-foreground tabular-nums">
                        {t("funnelRate", { percent: Math.round((value / from) * 100) })}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </Card>
          )}

          <Card title={t("buyersTitle")} aside={m.ordersTotal > 0 && t("ordersCount", { count: m.ordersTotal })}>
            {m.orders.length === 0 ? (
              <p className="border-t px-4 py-6 text-[0.9rem] text-muted-foreground sm:px-5">{t("noBuyers")}</p>
            ) : (
              <ul>
                {m.orders.map((o) => (
                  <li
                    key={o.orderId}
                    className="grid gap-x-5 gap-y-1.5 border-t px-4 py-3.5 text-[0.85rem] sm:px-5 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center"
                  >
                    <span className="grid min-w-0 gap-0.5">
                      <Link href={`/admin/users/${o.user.id}`} className={`${link} truncate`}>
                        {o.user.name}
                      </Link>
                      <span className="truncate text-muted-foreground">{o.user.email}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {dateTime(o.createdAt)} ·{" "}
                        {o.commissionKind === "RENEWAL" ? t("renewal") : <span className="font-mono">{o.code}</span>}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-2 md:justify-end">
                      <Chip tone={orderTone[o.status]}>{a(`status.${o.status}`)}</Chip>
                      <span className="font-semibold tabular-nums">{rupiah(o.amount)}</span>
                    </span>
                    {/* An unpaid order has no commission yet: its order status says so. */}
                    <span className="flex items-center gap-2 md:min-w-[11rem] md:justify-end">
                      {o.status !== "PENDING" && (
                        <>
                          <span className="text-muted-foreground">{t("commissionShort")}</span>
                          <span className="tabular-nums">{rupiah(o.commission)}</span>
                          <Chip tone={commissionTone[o.commissionStatus]}>{t(`commission.${o.commissionStatus}`)}</Chip>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {pager("buyers", buyersPage, m.ordersTotal)}
          </Card>

          <Card title={t("payoutsTitle")}>
            {m.payouts.length === 0 ? (
              <p className="border-t px-4 py-6 text-[0.9rem] text-muted-foreground sm:px-5">{t("noPayouts")}</p>
            ) : (
              <ul>
                {m.payouts.map((p) => (
                  <li
                    key={p.id}
                    className="grid gap-x-5 gap-y-1 border-t px-4 py-3 text-[0.85rem] sm:px-5 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-baseline"
                  >
                    <span className="grid">
                      <span className="text-[1rem] font-semibold tabular-nums">{rupiah(p.netAmount)}</span>
                      {p.taxAmount > 0 && (
                        <span className="text-[0.8rem] text-muted-foreground tabular-nums">
                          {t("grossTax", { gross: rupiah(p.amount), tax: rupiah(p.taxAmount) })}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="font-mono break-all">{p.reference}</span>
                      <span className="text-muted-foreground"> · {t("payoutOrders", { count: p.orders })}</span>
                    </span>
                    <span className="text-muted-foreground tabular-nums md:text-right">
                      {a("user.grantBy", { name: p.by, date: dateTime(p.paidAt) })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {pager("payouts", payoutsPage, m.payoutsTotal)}
          </Card>
        </div>

        {/* Money owed comes first on a phone: paying it is why the admin opened this page. */}
        <div className={`grid gap-6 ${m.payout.due ? "max-lg:order-first" : ""}`}>
          <Card title={t("payoutTitle")}>
            <div className="grid gap-4 border-t px-4 pt-4 pb-5 sm:px-5">
              <div className="grid gap-1">
                <p className="text-[0.85rem] text-muted-foreground">{t("payable")}</p>
                <p className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                  {rupiah(e.payable)}
                </p>
              </div>
              {m.payout.due && (
                <dl className="grid gap-1 text-[0.9rem]">
                  {m.payout.tax > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{t("taxLine", { percent: m.payout.taxPercent })}</dt>
                      <dd className="tabular-nums">−{rupiah(m.payout.tax)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 font-semibold">
                    <dt>{t("transferNet")}</dt>
                    <dd className="tabular-nums">{rupiah(m.payout.net)}</dd>
                  </div>
                </dl>
              )}
              {e.payable > 0 && !m.payout.due && (
                <p className="text-[0.85rem] text-muted-foreground">
                  {t("belowMinimum", { minimum: rupiah(m.payout.minimum) })}
                </p>
              )}
              {m.payout.due && (
                <div className="grid gap-0.5 rounded-[16.8px] bg-muted/60 px-4 py-3 text-[0.9rem]">
                  <p className="text-[0.8rem] text-muted-foreground">{t("transferTo")}</p>
                  {m.bank ? (
                    <>
                      <p className="font-semibold">{m.bank.bankName}</p>
                      <p className="font-mono text-[1rem] tracking-wide select-all [font-variant-ligatures:none]">
                        {m.bank.accountNumber}
                      </p>
                      <p>{t("accountName", { name: m.bank.accountName })}</p>
                    </>
                  ) : (
                    <p className="font-semibold text-warning">{t("noBankPayout")}</p>
                  )}
                </div>
              )}
              {e.payable === 0 && <p className="text-[0.85rem] text-muted-foreground">{t("nothingOwed")}</p>}
              {/* Always mounted, so "recorded" stays on screen after the refresh brings the amount owed to zero. */}
              <PayoutForm
                id={m.id}
                owed={m.payout.due ? e.payable : 0}
                owedLabel={rupiah(m.payout.net)}
                labels={{
                  reference: t("reference"),
                  referenceHint: t("referenceHint"),
                  submit: t("markPaid"),
                  saving: t("saving"),
                  saved: t("payoutSaved"),
                  confirm: t.raw("payoutConfirm") as string,
                  reload: t("reload"),
                  errors: {
                    NOTHING_PAYABLE: t("errors.nothingPayable"),
                    PAYABLE_CHANGED: t("errors.payableChanged"),
                    BELOW_MINIMUM: t("errors.belowMinimum"),
                    default: t("failed"),
                  },
                }}
              />
            </div>
          </Card>

          <Card title={t("todayCode")}>
            <div className="grid justify-items-start gap-1.5 border-t px-4 pt-4 pb-5 sm:px-5">
              {m.today ? (
                <>
                  <CopyCode code={m.today.code} labels={{ copy: t("copy"), copied: t("copied") }} />
                  <span className="text-[0.8rem] text-muted-foreground">
                    {t("rotates", { time: time(m.today.rotatesAt) })}
                  </span>
                  <span className="mt-3 text-[0.8rem] font-semibold text-muted-foreground">{t("permanentCode")}</span>
                  <CopyCode code={m.promoCode} labels={{ copy: t("copy"), copied: t("copied") }} />
                </>
              ) : (
                <p className="text-[0.85rem] text-muted-foreground">{t("noCodeInactive")}</p>
              )}
            </div>
          </Card>
          <Card title={t("tierTitle")} aside={m.tierNote ? t("tierPinned") : t("tierAuto")}>
            <div className="grid gap-4 border-t px-4 pt-4 pb-5 sm:px-5">
              <div className="grid gap-1">
                <p className="text-[1.45rem] leading-none font-semibold">{t(`tiers.${m.tier}`)}</p>
                <p className="text-[0.85rem] text-muted-foreground">
                  {t("tierLine", {
                    percent: m.tierProgress.renewalPercent,
                    active: m.tierProgress.activeStudents,
                  })}
                  {m.tierProgress.next &&
                    ` · ${t("tierNext", {
                      needed: m.tierProgress.next.needed,
                      tier: t(`tiers.${m.tierProgress.next.tier}`),
                    })}`}
                </p>
                {m.tierNote && <p className="text-[0.85rem]">{t("tierNoteLine", { note: m.tierNote })}</p>}
              </div>
              <TierForm
                id={m.id}
                tier={m.tier}
                pinned={m.tierNote !== null}
                labels={{
                  tier: t("tierField"),
                  tiers: { STARTER: t("tiers.STARTER"), SILVER: t("tiers.SILVER"), GOLD: t("tiers.GOLD") },
                  reason: t("tierReason"),
                  reasonHint: t("tierReasonHint"),
                  pin: t("tierPin"),
                  unpin: t("tierUnpin"),
                  saving: t("saving"),
                  saved: t("tierSaved"),
                  failed: t("failed"),
                }}
              />
            </div>
          </Card>
          <Card title={t("bonusesTitle")}>
            {m.bonuses.length === 0 ? (
              <p className="border-t px-4 py-4 text-[0.85rem] text-muted-foreground sm:px-5">{t("noBonuses")}</p>
            ) : (
              <ul>
                {m.bonuses.map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-4 py-3 text-[0.85rem] sm:px-5"
                  >
                    <span className="min-w-0 flex-1">{b.note}</span>
                    <span className="text-muted-foreground tabular-nums">{dateTime(b.createdAt)}</span>
                    <span className="font-semibold tabular-nums">{rupiah(b.amount)}</span>
                    <Chip tone={commissionTone[b.status as keyof typeof commissionTone] ?? "neutral"}>
                      {t(`commission.${b.status as keyof typeof commissionTone}`)}
                    </Chip>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title={t("bankTitle")}>
            <div className="border-t px-4 pt-3 pb-4 text-[0.9rem] sm:px-5">
              {m.bank ? (
                <dl className="grid gap-1.5">
                  {[
                    [t("bankName"), m.bank.bankName],
                    [t("accountNumber"), m.bank.accountNumber],
                    [t("accountHolder"), m.bank.accountName],
                    ["NIK", m.bank.nik ?? t("notGiven")],
                    ["NPWP", m.bank.npwp ?? t("notGiven")],
                  ].map(([k, v]) => (
                    <div key={k} className="grid gap-x-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-muted-foreground">{t("noBank")}</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
