import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Chip, Empty, PageHeader } from "@/components/admin/ui";
import { BankForm } from "@/components/marketer/bank-form";
import { commissionTone, rupiah } from "@/components/marketer/referrals";
import { serverApi } from "@/lib/api-server";
import { getMarketer } from "@/lib/marketer";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/marketer/payouts">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: t("payouts.title") };
}

export default async function PayoutsPage({ params }: PageProps<"/[locale]/marketer/payouts">) {
  const locale = (await params).locale as Locale;
  const [t, tb, format, { data: m }, res] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer.payouts" }),
    getTranslations({ locale, namespace: "Marketer.buyers" }),
    getFormatter({ locale }),
    getMarketer(),
    (await serverApi()).api.marketer.payouts.get(),
  ]);
  if (!m || !res.data) return null; // the layout's gate handles 401/403
  const payouts = res.data.payouts;
  const date = (d: Date | string) => format.dateTime(new Date(d), { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  const money = (n: number) => rupiah(locale, n);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <PageHeader title={t("title")} meta={t("meta")}>
        <p className="text-[0.95rem] font-semibold tabular-nums">
          {t("payable", { amount: money(m.earnings.payable) })}
        </p>
      </PageHeader>

      <section aria-labelledby="bank-title" className="grid gap-5 rounded-[22px] border bg-card p-5 sm:p-6">
        <div className="grid gap-1">
          <h2 id="bank-title" className="text-[1.2rem] font-semibold tracking-[-0.02em]">
            {t("bankTitle")}
          </h2>
          <p className={m.bank ? "text-[0.92rem] text-muted-foreground" : "text-[0.92rem] font-semibold text-warning"}>
            {m.bank ? t("bankBody") : t("bankMissing")}
          </p>
        </div>
        <div className="max-w-[28rem]">
          <BankForm
            bank={m.bank}
            labels={{
              bankName: t("bankName"),
              bankNameHint: t("bankNameHint"),
              accountNumber: t("accountNumber"),
              accountName: t("accountName"),
              accountNameHint: t("accountNameHint"),
              nik: t("nik"),
              npwp: t("npwp"),
              taxIdsHint: t("taxIdsHint"),
              invalidNik: t("invalidNik"),
              invalidNpwp: t("invalidNpwp"),
              save: t("save"),
              saved: t("saved"),
              saveFailed: t("saveFailed"),
            }}
          />
        </div>
      </section>

      <section aria-labelledby="bonus-title" className="grid gap-4">
        <h2 id="bonus-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
          {t("bonusTitle")}
        </h2>
        {m.bonuses.length === 0 ? (
          <Empty>{t("bonusEmpty")}</Empty>
        ) : (
          <ul className="grid divide-y rounded-[22px] border bg-card">
            {m.bonuses.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-3 sm:px-5"
              >
                <div className="grid min-w-0">
                  <span className="font-semibold">{b.note}</span>
                  <span className="text-[0.82rem] text-muted-foreground tabular-nums">{date(b.createdAt)}</span>
                </div>
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <span className="font-semibold">{money(b.amount)}</span>
                  <Chip tone={commissionTone[b.status as keyof typeof commissionTone]}>
                    {tb(`commission.${b.status as keyof typeof commissionTone}`)}
                  </Chip>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-title" className="grid gap-4">
        <h2 id="history-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
          {t("historyTitle")}
        </h2>
        {payouts.length === 0 ? (
          <Empty>{t("empty")}</Empty>
        ) : (
          <>
            <ul className="grid gap-3 sm:hidden">
              {payouts.map((p) => (
                <li key={p.id} className="grid gap-1 rounded-2xl border bg-card px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold tabular-nums">{money(p.netAmount)}</span>
                    <span className="text-[0.85rem] text-muted-foreground">{date(p.paidAt)}</span>
                  </div>
                  <p className="text-[0.85rem] text-muted-foreground tabular-nums">
                    {t("orders", { count: p.orders })}
                    {p.taxAmount > 0 && ` · ${t("taxNote", { gross: money(p.amount), tax: money(p.taxAmount) })}`}
                  </p>
                  <p className="font-mono text-[0.78rem] break-all text-muted-foreground">{p.reference}</p>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-[22px] border bg-card sm:block">
              <table className="w-full min-w-[560px] border-collapse text-left text-[0.9rem]">
                <thead>
                  <tr className="border-b bg-muted/60 text-[0.8rem] text-muted-foreground">
                    <th className="px-4 py-2.5 font-semibold">{t("cols.date")}</th>
                    <th className="px-4 py-2.5 text-right font-semibold">{t("cols.amount")}</th>
                    <th className="px-4 py-2.5 font-semibold">{t("cols.reference")}</th>
                    <th className="px-4 py-2.5 text-right font-semibold">{t("cols.orders")}</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">{date(p.paidAt)}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                        <span className="font-semibold">{money(p.netAmount)}</span>
                        {p.taxAmount > 0 && (
                          <span className="block text-[0.8rem] text-muted-foreground">
                            {t("taxNote", { gross: money(p.amount), tax: money(p.taxAmount) })}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[0.82rem] break-all">{p.reference}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{p.orders}</td>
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
