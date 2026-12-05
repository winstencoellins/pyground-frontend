import { PauseCircle } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/admin/ui";
import { QrCard } from "@/components/marketer/qr-card";
import { CaptionCards, WhatsAppCards } from "@/components/marketer/text-cards";
import { getMarketer } from "@/lib/marketer";
import { siteUrl } from "@/lib/seo";

type Locale = "id" | "en";
const CAPTIONS = ["instagram", "tiktok", "daily", "progress", "status"] as const;
const WA = ["friend", "group", "family"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/marketer/kit">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Marketer" });
  return { title: t("kit.title") };
}

export default async function KitPage({ params }: PageProps<"/[locale]/marketer/kit">) {
  const locale = (await params).locale as Locale;
  // Captions come in both languages whatever the portal language is (the toggle on the page).
  const [t, tid, ten, { data: m }] = await Promise.all([
    getTranslations({ locale, namespace: "Marketer" }),
    getTranslations({ locale: "id", namespace: "Marketer.kit" }),
    getTranslations({ locale: "en", namespace: "Marketer.kit" }),
    getMarketer(),
  ]);
  if (!m) return null; // the layout's gate handles 401/403

  if (!m.permanent) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <PageHeader title={t("kit.title")} />
        <section className="flex gap-3 rounded-[22px] border bg-card p-5 sm:px-6">
          <PauseCircle className="mt-0.5 size-5 shrink-0 text-primary-text" aria-hidden />
          <div className="grid gap-1">
            <h2 className="font-semibold">{t("overview.inactiveTitle")}</h2>
            <p className="text-[0.92rem] text-muted-foreground">{t("overview.inactiveBody")}</p>
          </div>
        </section>
      </div>
    );
  }

  const url = `${siteUrl}${m.permanent.path}`;
  const vars = { url, percent: m.rates.discountPercent };
  const caption = (tl: typeof tid) =>
    CAPTIONS.map((k) => ({ key: k, label: tl(`captions.${k}.label`), text: tl(`captions.${k}.text`, vars) }));
  const labels = {
    copy: t("kit.copy"),
    share: t("kit.share"),
    copied: t("overview.copied"),
    failed: t("overview.copyFailed"),
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <PageHeader title={t("kit.title")} meta={t("kit.meta")} />

      <section
        aria-labelledby="qr-title"
        className="grid gap-5 rounded-[22px] border bg-card p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6"
      >
        <div className="grid content-start gap-2">
          <h2 id="qr-title" className="text-[1.2rem] font-semibold tracking-[-0.02em]">
            {t("kit.qrTitle")}
          </h2>
          <p className="text-[0.92rem] text-muted-foreground">{t("kit.qrBody")}</p>
          <p className="font-mono text-[0.88rem] break-all [font-variant-ligatures:none]">{url}</p>
        </div>
        <QrCard
          url={url}
          fileName={`pyground-${m.permanent.code.toLowerCase()}`}
          labels={{ alt: t("kit.qrAlt", { url }), png: t("kit.downloadPng"), svg: t("kit.downloadSvg") }}
        />
      </section>

      <section aria-labelledby="captions-title" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="captions-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
            {t("kit.captionsTitle")}
          </h2>
          <p className="text-[0.92rem] text-muted-foreground">{t("kit.captionsBody")}</p>
        </div>
        <CaptionCards
          captions={{ id: caption(tid), en: caption(ten) }}
          initialLang={locale}
          langLabel={t("kit.langLabel")}
          labels={labels}
        />
      </section>

      <section aria-labelledby="wa-title" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="wa-title" className="text-[1.3rem] font-semibold tracking-[-0.02em]">
            {t("kit.waTitle")}
          </h2>
          <p className="text-[0.92rem] text-muted-foreground">{t("kit.waBody")}</p>
        </div>
        <WhatsAppCards
          items={WA.map((k) => ({ key: k, label: t(`kit.wa.${k}.label`), text: t(`kit.wa.${k}.text`, vars) }))}
          send={t("kit.send")}
          labels={labels}
        />
      </section>

      <p className="text-[0.88rem] text-muted-foreground">{t("kit.later")}</p>
    </div>
  );
}
