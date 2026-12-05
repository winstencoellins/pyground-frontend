import { getFormatter, getTranslations } from "next-intl/server";
import { Chip, type Tone } from "@/components/admin/ui";

type Locale = "id" | "en";
export type Referral = {
  id: string;
  buyer: { name: string; email: string };
  status: "PENDING" | "PAID" | "REFUNDED";
  amount: number;
  commission: number;
  commissionStatus: "PENDING" | "PAYABLE" | "PAID" | "VOID";
  commissionKind: "FIRST" | "RENEWAL" | "BONUS";
  createdAt: Date | string;
};

export const rupiah = (locale: Locale, n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;

const orderTone = { PENDING: "neutral", PAID: "success", REFUNDED: "quiet" } as const satisfies Record<string, Tone>;
export const commissionTone = {
  PENDING: "neutral",
  PAYABLE: "teal",
  PAID: "success",
  VOID: "quiet",
} as const satisfies Record<string, Tone>;

/** Orders made with the marketer's code: stacked cards on phones, a table from sm. Buyers arrive masked. */
export async function ReferralList({ rows, locale }: { rows: Referral[]; locale: Locale }) {
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer.buyers" }),
    getFormatter({ locale }),
  ]);
  const date = (d: Date | string) => format.dateTime(new Date(d), { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  const money = (n: number) => rupiah(locale, n);
  // An unpaid order has no commission yet (the API sends 0 / PENDING): show nothing rather than "held Rp0".
  const commission = (r: Referral) =>
    r.status === "PENDING" ? (
      <span className="text-muted-foreground">—</span>
    ) : (
      <span className="inline-flex items-center gap-2">
        <span className={r.commissionStatus === "VOID" ? "text-muted-foreground line-through" : "font-semibold"}>
          {money(r.commission)}
        </span>
        <Chip tone={commissionTone[r.commissionStatus]}>{t(`commission.${r.commissionStatus}`)}</Chip>
      </span>
    );
  return (
    <>
      <ul className="grid gap-3 sm:hidden">
        {rows.map((r) => (
          <li key={r.id} className="grid gap-1.5 rounded-2xl border bg-card px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="grid min-w-0">
                <span className="font-semibold">{r.buyer.name}</span>
                <span className="truncate text-[0.82rem] text-muted-foreground">
                  {r.buyer.email} · {t(`kind.${r.commissionKind}`)}
                </span>
              </div>
              <Chip tone={orderTone[r.status]}>{t(`order.${r.status}`)}</Chip>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.88rem] tabular-nums">
              <span className="text-muted-foreground">
                {date(r.createdAt)} · {money(r.amount)}
              </span>
              {commission(r)}
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-[22px] border bg-card sm:block">
        <table className="w-full min-w-[640px] border-collapse text-left text-[0.9rem]">
          <thead>
            <tr className="border-b bg-muted/60 text-[0.8rem] text-muted-foreground">
              <th className="px-4 py-2.5 font-semibold">{t("cols.date")}</th>
              <th className="px-4 py-2.5 font-semibold">{t("cols.buyer")}</th>
              <th className="px-4 py-2.5 font-semibold">{t("cols.order")}</th>
              <th className="px-4 py-2.5 text-right font-semibold">{t("cols.amount")}</th>
              <th className="px-4 py-2.5 font-semibold">{t("cols.commission")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{date(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className="font-semibold">{r.buyer.name}</span>{" "}
                  <span className="text-muted-foreground">{r.buyer.email}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <Chip tone={orderTone[r.status]}>{t(`order.${r.status}`)}</Chip>
                    <span className="text-[0.82rem] text-muted-foreground">{t(`kind.${r.commissionKind}`)}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">{money(r.amount)}</td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{commission(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
