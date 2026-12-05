import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Chip, Empty, PageHeader } from "@/components/admin/ui";
import { Pager } from "@/components/admin/pager";
import { commissionTone, ReferralList } from "@/components/marketer/referrals";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";
const LIMIT = 20;
const STATUSES = ["PENDING", "PAYABLE", "PAID", "VOID"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/marketer/buyers">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: t("buyers.title") };
}

export default async function BuyersPage({ params, searchParams }: PageProps<"/[locale]/marketer/buyers">) {
  const locale = (await params).locale as Locale;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [t, res] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer.buyers" }),
    (await serverApi()).api.marketer.referrals.get({ query: { page, limit: LIMIT } }),
  ]);
  if (!res.data) return null; // the layout's gate handles 401/403
  const { referrals, total } = res.data;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title={t("title")} meta={t("meta", { count: total })} />
      {total === 0 ? (
        <div className="grid gap-4">
          <Empty>{t("empty")}</Empty>
          <Link
            href="/marketer"
            className="inline-flex h-11 items-center justify-self-center rounded-full bg-foreground px-5 text-[0.92rem] font-semibold text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            {t("emptyCta")}
          </Link>
        </div>
      ) : (
        <>
          <ReferralList rows={referrals} locale={locale} />
          <Pager
            page={page}
            limit={LIMIT}
            total={total}
            href={(p) => `/marketer/buyers${p > 1 ? `?page=${p}` : ""}`}
            labels={{ prev: t("prev"), next: t("next"), summary: t.raw("summary") as string }}
          />
        </>
      )}
      <section aria-labelledby="legend-title" className="grid gap-3 rounded-[22px] border bg-card p-5 sm:px-6">
        <h2 id="legend-title" className="font-semibold">
          {t("legendTitle")}
        </h2>
        <dl className="grid gap-2.5 text-[0.9rem] sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-4">
          {STATUSES.map((s) => (
            <div key={s} className="contents">
              <dt>
                <Chip tone={commissionTone[s]}>{t(`commission.${s}`)}</Chip>
              </dt>
              <dd className="text-muted-foreground max-sm:mb-1">{t(`legend.${s}`)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
