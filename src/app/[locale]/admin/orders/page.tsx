import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Pager, qs, SearchForm } from "@/components/admin/pager";
import { Chip, Empty, FilterLinks, orderTone, PageHeader } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { getPaymentMethodName } from "@/lib/payment-method";

type Locale = "id" | "en";
const userLink =
  "rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50";
const STATUSES = ["PENDING", "PAID", "FAILED", "EXPIRED", "REFUNDED"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/orders">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.orders") };
}

export default async function AdminOrders({ params, searchParams }: PageProps<"/[locale]/admin/orders">) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : undefined;
  const status = STATUSES.find((s) => s === sp.status);
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const [t, method, format, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getPaymentMethodName(locale),
    getFormatter({ locale }),
    (await serverApi()).api.admin.orders.get({ query: { q, status, page, limit: 20 } }),
  ]);
  if (res.error) throw new Error(`admin orders failed: ${res.error.status}`);
  const { orders, total, limit } = res.data;
  const date = (d: Date | string) =>
    format.dateTime(new Date(d), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
  const filtered = q || status;

  return (
    <>
      <PageHeader
        title={t("nav.orders")}
        meta={q ? t("found", { count: total, q }) : t("ordersMeta", { count: total })}
      >
        <SearchForm q={q} placeholder={t("searchOrders")} button={t("search")}>
          {status && <input type="hidden" name="status" value={status} />}
        </SearchForm>
      </PageHeader>

      <FilterLinks
        label={t("colStatus")}
        items={[
          { href: `/admin/orders${qs({ q })}`, label: t("allStatuses"), current: !status },
          ...STATUSES.map((s) => ({
            href: `/admin/orders${qs({ q, status: s })}`,
            label: t(`status.${s}`),
            current: s === status,
          })),
        ]}
      />

      {orders.length === 0 ? (
        <Empty>{filtered ? t("noneFiltered") : t("noOrders")}</Empty>
      ) : (
        <div className="overflow-hidden rounded-[22px] border bg-card">
          {/* Phones and tablets: one row per order, so status, amount and who paid show without side-scrolling. */}
          <ul className="lg:hidden">
            {orders.map((o) => (
              <li key={o.orderId} className="grid gap-1.5 border-t px-4 py-3.5 text-[0.85rem] first:border-t-0 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <Chip tone={orderTone[o.status]}>{t(`status.${o.status}`)}</Chip>
                  <span className="text-[1rem] font-semibold tabular-nums">{rupiah(o.amount)}</span>
                </div>
                {o.code && <CodeLine code={o.code} discount={rupiah(o.discount)} />}
                <p className="truncate">
                  <Link href={`/admin/users/${o.user.id}`} className={userLink}>
                    {o.user.name}
                  </Link>{" "}
                  <span className="text-muted-foreground">{o.user.email}</span>
                </p>
                <p className="text-muted-foreground tabular-nums">
                  {date(o.createdAt)} · {method(o.paymentType)}
                </p>
                <p className="font-mono text-[0.8rem] break-all text-muted-foreground">{o.orderId}</p>
              </li>
            ))}
          </ul>
          <table className="hidden w-full border-collapse text-left text-[0.85rem] lg:table">
            <thead className="border-b text-[0.8rem] text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 pl-5 font-semibold">{t("colStatus")}</th>
                <th className="px-4 py-3 font-semibold">{t("colUser")}</th>
                <th className="px-4 py-3 text-right font-semibold">{t("colAmount")}</th>
                <th className="px-4 py-3 font-semibold">{t("colMethod")}</th>
                <th className="px-4 py-3 font-semibold">{t("colCreated")}</th>
                <th className="py-3 pr-5 pl-4 font-semibold">{t("colOrderId")}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderId} className="border-t first:border-t-0 hover:bg-muted/40">
                  <td className="py-3 pr-4 pl-5">
                    <Chip tone={orderTone[o.status]}>{t(`status.${o.status}`)}</Chip>
                  </td>
                  <td className="max-w-[15rem] px-4 py-3">
                    <Link href={`/admin/users/${o.user.id}`} className={`block truncate ${userLink}`}>
                      {o.user.name}
                    </Link>
                    <span className="block truncate text-[0.8rem] text-muted-foreground" title={o.user.email}>
                      {o.user.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                    <span className="font-semibold">{rupiah(o.amount)}</span>
                    {o.code && <CodeLine code={o.code} discount={rupiah(o.discount)} />}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {o.paymentType ? method(o.paymentType) : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                    {date(o.createdAt)}
                  </td>
                  <td className="max-w-[12rem] truncate py-3 pr-5 pl-4" title={o.orderId}>
                    <span className="font-mono text-[0.8rem] select-all">{o.orderId}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={page}
        limit={limit}
        total={total}
        href={(p) => `/admin/orders${qs({ q, status, page: p })}`}
        labels={{ prev: t("prev"), next: t("next"), summary: t.raw("pageOf") as string }}
      />
    </>
  );
}

/** Under the amount: the marketer code the buyer used and what it took off the list price. */
function CodeLine({ code, discount }: { code: string; discount: string }) {
  return (
    <span className="block text-[0.8rem] font-normal text-muted-foreground tabular-nums">
      <span className="font-mono [font-variant-ligatures:none]">{code}</span> · −{discount}
    </span>
  );
}
