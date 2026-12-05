import { ArrowRight, Landmark, MessageCircle, PauseCircle } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Empty, FilterLinks } from "@/components/admin/ui";
import { CopyButton } from "@/components/marketer/copy-button";
import { PartnersSwitch } from "@/components/marketer/partners-switch";
import { ReferralList, rupiah } from "@/components/marketer/referrals";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { getMarketer } from "@/lib/marketer";
import { siteUrl } from "@/lib/seo";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/marketer">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: t("nav.overview") };
}

const PERIODS = ["7", "30", "90", "all"] as const;

export default async function MarketerOverview({ params, searchParams }: PageProps<"/[locale]/marketer">) {
  const locale = (await params).locale as Locale;
  const raw = (await searchParams).days;
  const period = PERIODS.find((p) => p === raw) ?? "30";
  const api = await serverApi();
  const [t, format, { data: m }, latest, funnelRes] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer" }),
    getFormatter({ locale }),
    getMarketer(),
    api.api.marketer.referrals.get({ query: { limit: 5 } }),
    api.api.marketer.funnel.get({ query: period === "all" ? {} : { days: Number(period) } }),
  ]);
  if (!m) return null; // the layout's gate shows sign-in or "not a marketer"
  const money = (n: number) => rupiah(locale, n);
  const copyLabels = { copied: t("overview.copied"), failed: t("overview.copyFailed") };
  const link = m.permanent && `${siteUrl}${m.permanent.path}`;
  const rows = latest.data?.referrals ?? [];
  const f = funnelRes.data?.funnel;
  const pct = (n: number, of: number) => Math.round((n / of) * 100);
  // Stage 1 and first payment are both measured against sign-ups, not the step before.
  const steps = f
    ? ([
        ["clicks", f.clicks, null, null],
        ["signups", f.signups, f.clicks, "ofClicks"],
        ["finishedStage1", f.finishedStage1, f.signups, "ofSignups"],
        ["firstPayments", f.firstPayments, f.signups, "ofSignups"],
      ] as const)
    : [];
  const stats = [
    { label: t("overview.stats.payable"), value: money(m.earnings.payable), hint: t("overview.stats.payableHint") },
    { label: t("overview.stats.pending"), value: money(m.earnings.pending), hint: t("overview.stats.pendingHint") },
    { label: t("overview.stats.paid"), value: money(m.earnings.paid) },
    { label: t("overview.stats.buyers"), value: String(m.earnings.buyers), hint: t("overview.stats.buyersHint") },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="grid gap-1">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">
          {t("overview.title", { name: m.name.split(" ")[0] })}
        </h1>
        {m.permanent && <p className="text-muted-foreground">{t("overview.body")}</p>}
      </header>

      {m.permanent && link ? (
        // The page's one next action: share the permanent link.
        <section
          aria-labelledby="link-title"
          className="grid gap-6 rounded-[22px] bg-band bg-[image:var(--gradient-band)] p-6 text-band-foreground sm:p-8"
        >
          <div className="grid gap-2">
            <h2 id="link-title" className="text-[1.05rem] font-semibold text-band-muted">
              {t("overview.linkTitle")}
            </h2>
            <p className="font-mono text-[1.35rem] leading-snug font-semibold break-all [font-variant-ligatures:none] sm:text-[1.9rem]">
              {link}
            </p>
            <p className="max-w-[60ch] text-[0.88rem] text-band-muted">
              {t("overview.linkHint", { percent: m.rates.discountPercent })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton
              text={link}
              label={t("overview.copyLink")}
              labels={copyLabels}
              className="bg-band-foreground text-band hover:bg-band-foreground/90 focus-visible:ring-band-foreground/50"
            />
            <a
              href={`https://wa.me/?text=${encodeURIComponent(t("overview.waText", { percent: m.rates.discountPercent, url: link }))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-band-foreground/40 px-5 text-[0.92rem] font-semibold outline-none hover:border-band-foreground focus-visible:ring-4 focus-visible:ring-band-foreground/50"
            >
              <MessageCircle className="size-4" aria-hidden /> {t("overview.whatsapp")}
            </a>
          </div>
          <div className="grid gap-4 border-t border-band-foreground/15 pt-5 sm:grid-cols-2">
            <div className="grid content-start gap-1.5">
              <p className="text-[0.85rem] text-band-muted">{t("overview.permanentCode")}</p>
              <p className="font-mono text-[1.3rem] leading-none font-semibold tracking-[0.04em] [font-variant-ligatures:none]">
                {m.permanent.code}
              </p>
              <p className="text-[0.8rem] text-band-muted">{t("overview.permanentCodeHint")}</p>
              <CopyButton
                text={m.permanent.code}
                label={t("overview.copyCode")}
                labels={copyLabels}
                className="h-9 border border-band-foreground/40 px-4 text-[0.85rem] hover:border-band-foreground focus-visible:ring-band-foreground/50"
              />
            </div>
            {m.today && (
              <div className="grid content-start gap-1.5">
                <p className="text-[0.85rem] text-band-muted">{t("overview.codeTitle")}</p>
                <p className="font-mono text-[1.3rem] leading-none font-semibold tracking-[0.04em] [font-variant-ligatures:none]">
                  {m.today.code}
                </p>
                <p className="text-[0.8rem] text-band-muted">
                  {t("overview.rotates", {
                    time: format.dateTime(new Date(m.today.rotatesAt), {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Jakarta",
                    }),
                  })}
                </p>
                <CopyButton
                  text={m.today.code}
                  label={t("overview.copyCode")}
                  labels={copyLabels}
                  className="h-9 border border-band-foreground/40 px-4 text-[0.85rem] hover:border-band-foreground focus-visible:ring-band-foreground/50"
                />
              </div>
            )}
          </div>
          <p className="text-[0.92rem]">
            {t("overview.how", {
              percent: m.rates.discountPercent,
              buyerPays: money(m.rates.buyerPays),
              listPrice: money(m.rates.listPrice),
              commission: money(m.rates.commissionPerSale),
            })}{" "}
            {t("overview.renewals")}
          </p>
        </section>
      ) : (
        <Notice icon={<PauseCircle className="size-5" aria-hidden />} title={t("overview.inactiveTitle")}>
          {t("overview.inactiveBody")}
        </Notice>
      )}

      {!m.bank && (
        <Notice
          icon={<Landmark className="size-5" aria-hidden />}
          title={t("overview.bankTitle")}
          action={
            <Link
              href="/marketer/payouts"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-[0.88rem] font-semibold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              {t("overview.bankCta")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          {t("overview.bankBody")}
        </Notice>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="grid content-start gap-2 rounded-[18px] border bg-card p-4 sm:px-5">
            <dt className="text-[0.85rem] text-muted-foreground">{s.label}</dt>
            <dd className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[1.9rem]">
              {s.value}
            </dd>
            {s.hint && <dd className="text-[0.82rem] text-muted-foreground">{s.hint}</dd>}
          </div>
        ))}
      </dl>

      <section aria-labelledby="tier-title" className="grid gap-5 rounded-[22px] border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h2 id="tier-title" className="text-[0.85rem] text-muted-foreground">
              {t("overview.tier.title")}
            </h2>
            <p className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em]">
              {t(`overview.tier.names.${m.tier.tier}`)}
            </p>
          </div>
          <div className="grid gap-1 text-[0.9rem] sm:text-right">
            <p className="font-semibold tabular-nums">
              {t("overview.tier.renewal", { percent: m.tier.renewalPercent })}
            </p>
            <p className="text-muted-foreground tabular-nums">
              {t("overview.tier.active", { count: m.tier.activeStudents })}
            </p>
          </div>
        </div>
        {m.tier.pinned ? (
          <p className="text-[0.88rem] font-semibold">{t("overview.tier.pinned")}</p>
        ) : m.tier.next ? (
          <div className="grid gap-2">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={m.tier.activeStudents + m.tier.next.needed}
              aria-valuenow={m.tier.activeStudents}
              aria-label={t("overview.tier.next", {
                needed: m.tier.next.needed,
                tier: t(`overview.tier.names.${m.tier.next.tier}`),
              })}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${Math.round((m.tier.activeStudents / (m.tier.activeStudents + m.tier.next.needed)) * 100)}%`,
                }}
              />
            </div>
            <p className="text-[0.85rem] text-muted-foreground tabular-nums">
              {t("overview.tier.next", {
                needed: m.tier.next.needed,
                tier: t(`overview.tier.names.${m.tier.next.tier}`),
              })}
            </p>
          </div>
        ) : (
          <p className="text-[0.88rem] text-muted-foreground">{t("overview.tier.top")}</p>
        )}
        <p className="text-[0.82rem] text-muted-foreground">{t("overview.tier.how")}</p>
        <div className="border-t pt-4">
          <PartnersSwitch
            initial={m.showOnPartners}
            gold={m.tier.tier === "GOLD"}
            labels={{
              label: t("overview.tier.partners"),
              hint: t("overview.tier.partnersHint"),
              failed: t("overview.tier.partnersFailed"),
              notGold: t("overview.tier.partnersNotGold"),
            }}
          />
        </div>
      </section>

      {f && (
        <section aria-labelledby="funnel-title" className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="funnel-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
              {t("overview.funnel.title")}
            </h2>
            <FilterLinks
              label={t("overview.funnel.periodLabel")}
              items={PERIODS.map((p) => ({
                href: p === "30" ? "/marketer" : `/marketer?days=${p}`,
                label: t(`overview.funnel.period.${p}`),
                current: p === period,
              }))}
            />
          </div>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
            <ol className="grid grid-cols-2 self-start overflow-hidden rounded-[22px] border bg-card sm:grid-cols-4">
              {steps.map(([key, value, from, rate], i) => (
                <li
                  key={key}
                  className="grid content-start gap-1.5 border-b p-4 max-sm:odd:border-r max-sm:nth-[n+3]:border-b-0 sm:border-r sm:border-b-0 sm:px-5 sm:last:border-r-0"
                >
                  <span className="text-[0.82rem] text-muted-foreground">
                    <span className="tabular-nums">{i + 1}.</span> {t(`overview.funnel.${key}`)}
                  </span>
                  <span className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                    {value.toLocaleString(locale === "id" ? "id-ID" : "en-US")}
                  </span>
                  {rate && (
                    <span className="text-[0.8rem] text-muted-foreground tabular-nums">
                      {from ? t(`overview.funnel.${rate}`, { percent: pct(value, from) }) : "—"}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {(["activeStudents", "refunds"] as const).map((key) => (
                <div key={key} className="grid content-start gap-1.5 rounded-[18px] border bg-card p-4 sm:px-5">
                  <dt className="text-[0.82rem] text-muted-foreground">{t(`overview.funnel.${key}`)}</dt>
                  <dd className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                    {f[key].toLocaleString(locale === "id" ? "id-ID" : "en-US")}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section aria-labelledby="latest-title" className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="latest-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
            {t("overview.latest")}
          </h2>
          {rows.length > 0 && (
            <Link href="/marketer/buyers" className="text-[0.9rem] font-semibold text-primary-text hover:underline">
              {t("overview.seeAll")}
            </Link>
          )}
        </div>
        {rows.length ? <ReferralList rows={rows} locale={locale} /> : <Empty>{t("buyers.empty")}</Empty>}
      </section>
    </div>
  );
}

function Notice({
  icon,
  title,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border bg-card p-5 sm:px-6">
      <div className="flex gap-3">
        <span className="mt-0.5 text-primary-text">{icon}</span>
        <div className="grid gap-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-[0.92rem] text-muted-foreground">{children}</p>
        </div>
      </div>
      {action}
    </section>
  );
}
