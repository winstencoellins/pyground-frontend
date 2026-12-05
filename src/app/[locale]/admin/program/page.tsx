import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { FlagActions } from "@/components/admin/flag-actions";
import { Card, Chip, PageHeader } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/program">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.program") };
}

/** The marketer program at a glance: what it brings in and costs, retention, the leaders, and flags to review. */
export default async function AdminProgram({ params }: PageProps<"/[locale]/admin/program">) {
  const locale = (await params).locale as Locale;
  const api = await serverApi();
  const [t, a, format, res, flagsRes] = await Promise.all([
    getTranslations({ locale, namespace: "Admin.program" }),
    getTranslations({ locale, namespace: "Admin" }),
    getFormatter({ locale }),
    api.api.admin.program.get({ query: { months: 6 } }),
    api.api.admin.program.flags.get(),
  ]);
  if (res.error || flagsRes.error) throw new Error("admin program failed");
  const { months, retention, leaderboard } = res.data;
  const flags = flagsRes.data.flags;
  const open = flags.filter((f) => !f.review);
  const n = (v: number) => v.toLocaleString(locale === "id" ? "id-ID" : "en-US");
  const rupiah = (v: number | null) => (v === null ? "–" : `Rp${n(v)}`);
  const monthLabel = (m: string) =>
    format.dateTime(new Date(`${m}-15T00:00:00Z`), { month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
  const percent = (p: { percent: number | null; cohort: number }) =>
    p.percent === null ? "–" : t("retained", { percent: p.percent, cohort: p.cohort });

  const cols = [
    ["referredRevenue", t("referredRevenue")],
    ["otherRevenue", t("otherRevenue")],
    ["discountCost", t("discountCost")],
    ["commissionCost", t("commissionCost")],
    ["costPerPaidStudent", t("costPerPaidStudent")],
  ] as const;

  return (
    <>
      <PageHeader title={a("nav.program")} meta={t("meta")}>
        {open.length > 0 && <Chip tone="danger">{t("openFlags", { count: open.length })}</Chip>}
      </PageHeader>

      <Card title={t("monthsTitle")} aside={t("monthsAside")}>
        <ul>
          <li className="hidden border-t px-5 py-2.5 text-[0.8rem] text-muted-foreground lg:grid lg:grid-cols-[7rem_repeat(5,minmax(0,1fr))] lg:gap-4">
            <span>{t("month")}</span>
            {cols.map(([k, label]) => (
              <span key={k} className="text-right">
                {label}
              </span>
            ))}
          </li>
          {months.map((m) => (
            <li
              key={m.month}
              className="grid gap-x-6 gap-y-1.5 border-t px-4 py-3 text-[0.9rem] sm:grid-cols-2 sm:px-5 lg:grid-cols-[7rem_repeat(5,minmax(0,1fr))] lg:items-baseline"
            >
              <span className="font-semibold sm:col-span-2 lg:col-span-1">{monthLabel(m.month)}</span>
              {cols.map(([k, label]) => (
                <span key={k} className="flex justify-between gap-2 lg:block lg:text-right">
                  <span className="text-[0.8rem] text-muted-foreground lg:hidden">{label}</span>
                  <span className="tabular-nums">{rupiah(m[k])}</span>
                </span>
              ))}
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <Card title={t("retentionTitle")}>
          <dl className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-5 gap-y-2.5 border-t px-4 py-4 text-[0.9rem] sm:px-5">
            <span />
            <dt className="text-right text-[0.8rem] font-semibold">{t("referred")}</dt>
            <dt className="text-right text-[0.8rem] font-semibold">{t("other")}</dt>
            {(
              [
                [t("payingStudents"), n(retention.referred.payingStudents), n(retention.other.payingStudents)],
                [t("month3"), percent(retention.referred.month3), percent(retention.other.month3)],
                [t("month6"), percent(retention.referred.month6), percent(retention.other.month6)],
                [t("ltv"), rupiah(retention.referred.lifetimeValue), rupiah(retention.other.lifetimeValue)],
              ] as const
            ).map(([label, r, o]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right tabular-nums">{r}</dd>
                <dd className="text-right tabular-nums">{o}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t px-4 py-3 text-[0.8rem] text-muted-foreground sm:px-5">{t("retentionNote")}</p>
        </Card>

        <Card title={t("leaderboardTitle")}>
          {leaderboard.length === 0 ? (
            <p className="border-t px-4 py-4 text-[0.85rem] text-muted-foreground sm:px-5">{t("noLeaders")}</p>
          ) : (
            <ol>
              {leaderboard.map((m, i) => (
                <li key={m.id} className="flex items-center gap-3 border-t px-4 py-3 text-[0.9rem] sm:px-5">
                  <span className="w-5 text-right text-muted-foreground tabular-nums">{i + 1}</span>
                  <Link
                    href={`/admin/marketers/${m.id}`}
                    className="min-w-0 flex-1 truncate rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50"
                  >
                    {m.name}
                  </Link>
                  <span className="font-mono text-[0.8rem] text-muted-foreground">{m.handle}</span>
                  <Chip tone="neutral">{a(`marketers.tiers.${m.tier}`)}</Chip>
                  <span className="w-16 text-right tabular-nums">{t("active", { count: m.activeStudents })}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card title={t("flagsTitle")} aside={t("flagsAside")}>
        {flags.length === 0 ? (
          <p className="border-t px-4 py-5 text-[0.9rem] text-muted-foreground sm:px-5">{t("noFlags")}</p>
        ) : (
          <ul>
            {flags.map((f) => (
              <li key={f.key} className="grid gap-2.5 border-t px-4 py-4 text-[0.9rem] sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={f.review ? "quiet" : "danger"}>{t(`kinds.${f.kind}`)}</Chip>
                  <Link
                    href={`/admin/marketers/${f.marketer.id}`}
                    className="rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50"
                  >
                    {f.marketer.name}
                  </Link>
                  <span className="font-mono text-[0.8rem] text-muted-foreground">{f.marketer.handle}</span>
                </div>
                <p className="text-muted-foreground">
                  {f.kind === "SHARED_IP" &&
                    t("detail.SHARED_IP", { users: f.detail.users ?? 0, ip: f.detail.ip ?? "" })}
                  {f.kind === "REFUND_RATE" &&
                    t("detail.REFUND_RATE", {
                      refunds: f.detail.refunds ?? 0,
                      payments: f.detail.payments ?? 0,
                      percent: f.detail.percent ?? 0,
                    })}
                  {f.kind === "QUICK_REFUND" &&
                    t("detail.QUICK_REFUND", { order: f.detail.orderId ?? "", hours: f.detail.hours ?? 0 })}
                  {f.commission &&
                    ` · ${t("commissionState", { amount: rupiah(f.commission.amount), status: a(`marketers.commission.${f.commission.status as "PENDING"}`) })}`}
                </p>
                {f.review ? (
                  <p className="text-[0.85rem]">
                    {t("reviewed", {
                      note: f.review.note,
                      name: f.review.by,
                      date: format.dateTime(new Date(f.review.at), { dateStyle: "medium", timeZone: "Asia/Jakarta" }),
                    })}
                  </p>
                ) : (
                  <FlagActions
                    flagKey={f.key}
                    commissionId={
                      f.commission && ["PENDING", "PAYABLE"].includes(f.commission.status) ? f.commission.id : null
                    }
                    labels={{
                      note: t("note"),
                      review: t("markReviewed"),
                      void: t("voidCommission"),
                      voidConfirm: t("voidConfirm"),
                      failed: a("marketers.failed"),
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
