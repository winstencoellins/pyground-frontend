import { ChevronRight, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CopyCode, Disclosure, NewMarketerForm } from "@/components/admin/marketer-forms";
import { Pager, qs, SearchForm } from "@/components/admin/pager";
import { Chip, Empty, PageHeader } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/marketers">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.marketers") };
}

export default async function AdminMarketers({ params, searchParams }: PageProps<"/[locale]/admin/marketers">) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : undefined;
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const api = await serverApi();
  const [t, admin, res, pricing] = await Promise.all([
    getTranslations({ locale, namespace: "Admin.marketers" }),
    getTranslations({ locale, namespace: "Admin" }),
    api.api.admin.marketers.get({ query: { q, page, limit: 20 } }),
    api.api.admin.pricing.get(),
  ]);
  if (res.error || pricing.error) throw new Error("admin marketers failed");
  const { marketers, total, limit, owedTotal: owed, activeCount: active, allCount } = res.data;
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
  // Who | today's code | buyers | owed now | paid out | chevron
  const row =
    "relative grid items-center gap-x-5 gap-y-2 px-4 py-3.5 sm:px-5 lg:grid-cols-[minmax(0,1fr)_12rem_4.5rem_7rem_7rem_1rem]";
  const num = "text-[0.85rem] tabular-nums lg:text-right";

  return (
    <>
      <PageHeader
        title={admin("nav.marketers")}
        meta={
          allCount > 0 && (
            <>
              {q ? admin("found", { count: total, q }) : t("activeCount", { active, total: allCount })}
              {owed > 0 && <> · {t("owedTotal", { amount: rupiah(owed) })}</>}
              {owed > 0 ? (
                <>
                  {" · "}
                  {/* A plain link: the browser downloads the file with the admin's own session. */}
                  <a
                    href="/api/admin/marketers/payouts.csv"
                    download
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {t("exportCsv")}
                  </a>
                </>
              ) : null}
            </>
          )
        }
      >
        {allCount > 0 && <SearchForm q={q} placeholder={t("search")} button={admin("search")} />}
      </PageHeader>

      {marketers.length === 0 ? (
        <Empty>{q ? t("noneFound", { q }) : t("none")}</Empty>
      ) : (
        <div className="overflow-hidden rounded-[22px] border bg-card">
          <div
            aria-hidden
            className={`${row} hidden border-b py-2.5 text-[0.8rem] font-semibold text-muted-foreground lg:grid`}
          >
            <span>{t("colMarketer")}</span>
            <span>{t("todayCode")}</span>
            <span className="text-right">{t("buyers")}</span>
            <span className="text-right">{t("payable")}</span>
            <span className="text-right">{t("paid")}</span>
            <span />
          </div>
          <ul>
            {marketers.map((m) => (
              <li key={m.id} className={`${row} border-t first:border-t-0 hover:bg-muted/40`}>
                <div className="grid min-w-0 gap-0.5">
                  <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    {/* Stretched link: the whole row opens the marketer; the copy button sits above it. */}
                    <Link
                      href={`/admin/marketers/${m.id}`}
                      className="truncate font-semibold outline-none after:absolute after:inset-0 focus-visible:after:rounded-[inherit] focus-visible:after:ring-4 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                    >
                      {m.user.name}
                    </Link>
                    <span className="font-mono text-[0.8rem] text-muted-foreground">{m.handle}</span>
                    {!m.active && <Chip tone="quiet">{t("inactive")}</Chip>}
                    {m.tier !== "STARTER" && <Chip tone="neutral">{t(`tiers.${m.tier}`)}</Chip>}
                    {m.payoutDue && <Chip tone="teal">{t("payoutDue")}</Chip>}
                  </p>
                  <p className="truncate text-[0.85rem] text-muted-foreground">
                    {m.user.email}
                    {!m.bank && <span className="text-warning"> · {t("noBankChip")}</span>}
                  </p>
                </div>
                <div className="relative z-10 justify-self-start">
                  {m.today ? (
                    <CopyCode code={m.today.code} labels={{ copy: t("copy"), copied: t("copied") }} />
                  ) : (
                    <span className="text-[0.85rem] text-muted-foreground max-lg:hidden">—</span>
                  )}
                </div>
                {/* Phones: the three figures in one line under the code. */}
                <dl className="flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] lg:contents">
                  {(
                    [
                      [t("buyers"), m.earnings.buyers.toLocaleString(locale === "id" ? "id-ID" : "en-US")],
                      [t("payable"), rupiah(m.earnings.payable)],
                      [t("paid"), rupiah(m.earnings.paid)],
                    ] as const
                  ).map(([k, v], i) => (
                    <div key={k} className="flex gap-1.5 lg:block">
                      <dt className="text-muted-foreground lg:sr-only">{k}</dt>
                      <dd
                        className={`${num} ${i === 1 && m.earnings.payable > 0 ? "font-semibold text-primary-text" : ""}`}
                      >
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <ChevronRight className="size-4 text-muted-foreground max-lg:hidden" aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      )}

      {total > limit && (
        <Pager
          page={page}
          limit={limit}
          total={total}
          href={(p) => `/admin/marketers${qs({ q, page: p })}`}
          labels={{ prev: admin("prev"), next: admin("next"), summary: admin.raw("pageOf") as string }}
        />
      )}

      <Disclosure className="group" defaultOpen={allCount === 0}>
        <summary className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border bg-card px-4 text-[0.85rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden />
          {t("newTitle")}
        </summary>
        <div className="grid gap-3 pt-3">
          <p className="max-w-[68ch] text-[0.85rem] text-muted-foreground">
            {t.rich("intro", {
              discount: pricing.data.discountPercent,
              commission: pricing.data.commissionPercent,
              pricing: (chunks) => (
                <Link
                  href="/admin/pricing"
                  className="font-semibold text-primary-text underline-offset-4 hover:underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
          <NewMarketerForm
            labels={{
              firstName: t("firstName"),
              lastName: t("lastName"),
              email: t("email"),
              hint: t("formHint"),
              add: t("add"),
              saving: t("saving"),
              savedInvited: t.raw("savedInvited") as string,
              savedExisting: t("savedExisting"),
              savedNotSent: t("savedNotSent"),
              errors: {
                ALREADY_MARKETER: t("errors.alreadyMarketer"),
                BAD_NAME: t("errors.badName"),
                default: t("failed"),
              },
            }}
          />
        </div>
      </Disclosure>
    </>
  );
}
