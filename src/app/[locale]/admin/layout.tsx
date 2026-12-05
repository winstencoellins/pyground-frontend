import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AdminSidebar, type NavCounts, type NavGroup, SidebarFrame } from "@/components/admin/admin-sidebar";
import { RouteSkeleton } from "@/components/admin/route-skeleton";
import { PageSkeleton } from "@/components/admin/skeletons";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConfirmProvider } from "@/components/ui/confirm-dialog";
import { redirect } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { getMe } from "@/lib/session";

type Locale = "id" | "en";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/admin">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: { default: t("title"), template: `%s · ${t("title")} · Pyground` }, robots: { index: false } };
}

/**
 * The admin workspace: its own frame (band sidebar, or a top bar and menu sheet on phones), outside the student app.
 * ADMIN only: the proxy requires a session, the gate below sends students a 404 (the API answers 403 anyway).
 */
export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const [t, common, app] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getTranslations({ locale, namespace: "Common" }),
    getTranslations({ locale, namespace: "App" }),
  ]);
  const groups: NavGroup[] = [
    { label: null, items: [{ key: "overview", label: t("nav.overview") }] },
    {
      label: t("shell.groups.sales"),
      items: [
        { key: "orders", label: t("nav.orders") },
        { key: "pricing", label: t("nav.pricing") },
      ],
    },
    {
      label: t("shell.groups.partners"),
      items: [
        { key: "marketers", label: t("nav.marketers") },
        { key: "program", label: t("nav.program") },
      ],
    },
    {
      label: t("shell.groups.students"),
      items: [
        { key: "users", label: t("nav.users") },
        { key: "lessons", label: t("nav.lessons") },
      ],
    },
  ];
  const labels = {
    brand: t("title"),
    nav: t("shell.nav"),
    menu: t("shell.menu"),
    close: t("shell.close"),
    backToApp: t("shell.backToApp"),
    signOut: t("shell.signOut"),
  };
  const controls = (
    <>
      <Suspense fallback={<div className="h-9 w-[76px] rounded-full border" />}>
        <LocaleSwitcher
          label={common("language")}
          names={{ id: common("languageNames.id"), en: common("languageNames.en") }}
        />
      </Suspense>
      <ThemeToggle label={common("themeToggle")} />
    </>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-foreground text-[0.9rem] font-semibold text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        {common("skipToContent")}
      </a>
      {/* The badges need the session and the API, so the frame renders first and they stream in. The outer
          fallbacks here and below don't read the URL: [id] pages only know it per request. */}
      <Suspense
        fallback={
          <SidebarFrame groups={groups} counts={{}} user={null} labels={labels} controls={controls} pathname={null} />
        }
      >
        <Suspense
          fallback={<AdminSidebar groups={groups} counts={{}} user={null} labels={labels} controls={controls} />}
        >
          <Sidebar locale={locale} groups={groups} labels={labels} controls={controls} />
        </Suspense>
      </Suspense>
      <main id="main" tabIndex={-1} className="min-w-0 outline-none">
        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[minmax(0,1fr)] content-start gap-6 px-4 pt-6 pb-16 sm:px-6 lg:px-10 lg:pt-9">
          <Suspense fallback={<PageSkeleton label={app("loading")} />}>
            <Suspense fallback={<RouteSkeleton label={app("loading")} />}>
              <AdminGate locale={locale}>
                <ConfirmProvider labels={{ confirm: t("dialog.confirm"), cancel: t("dialog.cancel") }}>
                  {children}
                </ConfirmProvider>
              </AdminGate>
            </Suspense>
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function AdminGate({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const me = await getMe();
  if (!me) redirect({ href: "/sign-in", locale });
  if (me?.role !== "ADMIN") notFound();
  return children;
}

async function Sidebar({
  locale,
  ...props
}: Omit<React.ComponentProps<typeof AdminSidebar>, "counts" | "user"> & { locale: Locale }) {
  const me = await getMe();
  if (me?.role !== "ADMIN") return <AdminSidebar {...props} counts={{}} user={null} />;
  const [t, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    (await serverApi()).api.admin.attention.get(),
  ]);
  // A failed count must never take the workspace down: no badges then.
  const a = res.data;
  const counts: NavCounts = a
    ? {
        marketers: { count: a.payouts.length, label: t("shell.badgePayouts", { count: a.payouts.length }) },
        program: { count: a.openFlags, label: t("shell.badgeFlags", { count: a.openFlags }) },
        orders: {
          count: a.failedPayments + a.stuckPayments,
          label: t("shell.badgeOrders", { count: a.failedPayments + a.stuckPayments }),
        },
      }
    : {};
  return <AdminSidebar {...props} counts={counts} user={me.name} />;
}
