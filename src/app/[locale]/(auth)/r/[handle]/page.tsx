import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-shell";
import { RecordVisit } from "@/components/referral/record-visit";
import { Link, redirect } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/r/[handle]">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Referral" });
  return { title: t("metaTitle"), robots: { index: false } };
}

/** A marketer's personal link (/r/HANDLE): who invited you, the discount, and the way in. */
export default function Page({ params }: PageProps<"/[locale]/r/[handle]">) {
  return (
    <Suspense>
      <Invite params={params} />
    </Suspense>
  );
}

async function Invite({ params }: { params: PageProps<"/[locale]/r/[handle]">["params"] }) {
  const { locale, handle } = await params;
  const [t, res] = await Promise.all([
    getTranslations({ locale: locale as Locale, namespace: "Referral" }),
    (await serverApi()).api.referrals({ handle: handle.slice(0, 20) }).get(),
  ]);
  // Unknown or deactivated partner (404), or a handle that can't exist (422): the normal site instead.
  if (!res.data) return redirect({ href: "/", locale: locale as Locale });
  const p = res.data;
  return (
    <>
      <RecordVisit handle={p.handle} />
      <p className="mb-3 w-fit rounded-full bg-accent px-3 py-1 text-[0.8rem] font-semibold text-accent-foreground">
        {t("invitedBy", { name: p.name })}
      </p>
      <AuthHeading title={t("title", { name: p.name })} body={t("body")} />
      {p.discountPercent > 0 && (
        <div className="mb-6 grid gap-1 rounded-[22px] border bg-card px-5 py-4">
          <p className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em]">
            {t("discount", { percent: p.discountPercent })}
          </p>
          <p className="text-[0.9rem] text-muted-foreground">{t("discountBody")}</p>
        </div>
      )}
      <div className="grid gap-3">
        <Link
          href="/sign-up"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-foreground text-[0.95rem] font-semibold text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
        >
          {t("cta")}
        </Link>
        <p className="text-center text-[0.9rem] text-muted-foreground">
          {t("haveAccount")}{" "}
          <Link
            href="/sign-in?next=/billing"
            className="rounded-sm font-semibold text-primary-text underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            {t("signIn")}
          </Link>
        </p>
        <p className="text-center text-[0.8rem] text-muted-foreground">{t("free")}</p>
      </div>
    </>
  );
}
