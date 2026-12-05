import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PricingForm } from "@/components/admin/pricing-form";
import { Chip, PageHeader } from "@/components/admin/ui";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/pricing">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.pricing") };
}

export default async function AdminPricing({ params }: PageProps<"/[locale]/admin/pricing">) {
  const locale = (await params).locale as Locale;
  const [t, nav, format, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin.pricing" }),
    getTranslations({ locale, namespace: "Admin.nav" }),
    getFormatter({ locale }),
    (await serverApi()).api.admin.pricing.get(),
  ]);
  if (res.error) throw new Error(`admin pricing failed: ${res.error.status}`);
  const { passPrice, discountPercent, commissionPercent, updatedAt, updatedBy, source } = res.data;

  return (
    <>
      <PageHeader
        title={nav("pricing")}
        meta={
          source === "env"
            ? t("fromEnv")
            : t("updated", {
                date: format.dateTime(new Date(updatedAt!), {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Jakarta",
                }),
                name: updatedBy?.name ?? t("deletedAdmin"),
              })
        }
      >
        {source === "env" && <Chip tone="neutral">{t("envChip")}</Chip>}
      </PageHeader>
      <PricingForm
        initial={{ passPrice, discountPercent, commissionPercent }}
        locale={locale}
        labels={{
          price: t("price"),
          priceHint: t("priceHint"),
          discount: t("discount"),
          discountHint: t("discountHint"),
          commission: t("commission"),
          commissionHint: t("commissionHint"),
          summaryTitle: t("summaryTitle"),
          listPrice: t("listPrice"),
          codeDiscount: t("codeDiscount"),
          buyerPays: t("buyerPays"),
          commissionRow: t("commissionRow"),
          afterCommission: t("afterCommission"),
          invalid: t("invalid"),
          unsaved: t("unsaved"),
          reset: t("reset"),
          save: t("save"),
          saving: t("saving"),
          saved: t("saved"),
          failed: t("failed"),
          confirm: t.raw("confirm") as string,
          range: t.raw("range") as string,
          was: t.raw("was") as string,
          noCode: t("noCode"),
          noCodeNote: t("noCodeNote"),
        }}
      />
      <p className="max-w-[68ch] text-[0.8rem] text-muted-foreground">{t("note")}</p>
    </>
  );
}
