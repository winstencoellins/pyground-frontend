import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { pageMeta } from "@/lib/seo";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/partners">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Partners" });
  return pageMeta({ locale, path: "/partners", title: t("title"), description: t("body") });
}

/** Gold partners who chose to be listed. Each card leads to their referral link. */
export default async function PartnersPage({ params }: PageProps<"/[locale]/partners">) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Partners" });
  return (
    <div className="grid gap-8">
      <div className="grid max-w-[640px] gap-2">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{t("title")}</h1>
        <p className="text-[1.05rem] text-muted-foreground">{t("body")}</p>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">{t("loading")}</p>}>
        <List locale={locale} />
      </Suspense>
    </div>
  );
}

async function List({ locale }: { locale: Locale }) {
  const [t, res] = await Promise.all([
    getTranslations({ locale, namespace: "Partners" }),
    (await serverApi()).api.referrals.partners.get(),
  ]);
  const partners = res.data?.partners ?? [];
  if (partners.length === 0) return <p className="text-muted-foreground">{t("empty")}</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {partners.map((p) => (
        <li key={p.handle}>
          <Link
            href={p.path}
            className="grid gap-1 rounded-[22px] border bg-card px-5 py-4 outline-none hover:border-foreground/30 focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            <span className="text-[1.1rem] font-semibold">{p.name}</span>
            <span className="font-mono text-[0.85rem] text-muted-foreground">{p.handle}</span>
            <span className="text-[0.85rem] font-semibold text-primary-text">{t("cta", { name: p.name })}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
