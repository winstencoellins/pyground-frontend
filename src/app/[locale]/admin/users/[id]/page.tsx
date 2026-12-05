import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccessForm } from "@/components/admin/access-form";
import { BackLink, Card, Chip, orderTone, PageHeader, type Tone } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";
import { getPaymentMethodName } from "@/lib/payment-method";

type Locale = "id" | "en";
const link =
  "rounded-sm font-semibold text-primary-text underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/50";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/users/[id]">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.users") };
}

export default async function AdminUser({ params }: PageProps<"/[locale]/admin/users/[id]">) {
  const { locale: l, id } = await params;
  const locale = l as Locale;
  const [t, format, method, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getFormatter({ locale }),
    getPaymentMethodName(locale),
    (await serverApi()).api.admin.users({ id }).get(),
  ]);
  // 422: an id longer than any real one.
  const status = res.error?.status as number | undefined;
  if (status === 404 || status === 422) notFound();
  if (res.error) throw new Error(`admin user failed: ${res.error.status}`);
  const u = res.data;
  const date = (d: Date | string) => format.dateTime(new Date(d), { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  const dateTime = (d: Date | string) =>
    format.dateTime(new Date(d), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
  const until = u.accessUntil ? new Date(u.accessUntil) : null;
  const [tone, access]: [Tone, string] =
    u.role === "ADMIN"
      ? ["teal", t("admin")]
      : u.hasAccess && until
        ? ["success", t("accessUntil", { date: dateTime(until) })]
        : until
          ? ["quiet", t("expired", { date: date(until) })]
          : ["neutral", t("noAccess")];
  const done = u.stages.reduce((s, x) => s + x.done, 0);
  const all = u.stages.reduce((s, x) => s + x.total, 0);

  const facts: [string, React.ReactNode][] = [
    [
      t("colEmail"),
      <>
        <span className="break-all">{u.email}</span>{" "}
        {u.emailVerified ? (
          <Chip tone="success">{t("user.verified")}</Chip>
        ) : (
          <Chip tone="danger">{t("unverified")}</Chip>
        )}
      </>,
    ],
    [t("user.role"), u.role === "ADMIN" ? t("admin") : t("user.student")],
    [t("user.language"), u.locale === "en" ? "English" : "Bahasa Indonesia"],
    [t("colJoined"), dateTime(u.createdAt)],
    [t("user.lastActive"), u.lastActive ? dateTime(u.lastActive) : t("user.neverActive")],
  ];
  if (u.marketer)
    facts.push([
      t("user.marketer"),
      <>
        <Link href={`/admin/marketers/${u.marketer.id}`} className={`${link} font-mono`}>
          {u.marketer.handle}
        </Link>{" "}
        {!u.marketer.active && <Chip tone="quiet">{t("marketers.inactive")}</Chip>}
      </>,
    ]);

  return (
    <>
      <BackLink href="/admin/users">{t("nav.users")}</BackLink>
      <PageHeader title={u.name} meta={u.email} />

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <Card title={t("user.identity")}>
          <dl className="grid px-4 pb-2 text-[0.9rem] sm:px-5">
            {facts.map(([k, v]) => (
              <div key={k} className="grid gap-x-4 gap-y-0.5 border-t py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title={t("colAccess")}>
          <div className="grid gap-1 border-t px-4 pt-4 pb-5 sm:px-5">
            <p className="flex flex-wrap items-center gap-2">
              <Chip tone={tone}>{access}</Chip>
            </p>
            {u.role === "ADMIN" ? (
              <p className="pt-2 text-[0.85rem] text-muted-foreground">{t("user.adminAccess")}</p>
            ) : (
              <>
                <p className="pt-2 text-[0.85rem] text-muted-foreground">{t("user.grantHint")}</p>
                <AccessForm
                  userId={u.id}
                  canRevoke={u.hasAccess}
                  labels={{
                    grant: t("grant"),
                    revoke: t("revoke"),
                    daysLabel: t("daysLabel"),
                    reasonLabel: t("reasonLabel"),
                    reasonPlaceholder: t("reasonPlaceholder"),
                    saving: t("saving"),
                    saved: t("saved"),
                    failed: t("failed"),
                    revokeConfirm: t("revokeConfirm"),
                  }}
                />
              </>
            )}
          </div>
        </Card>
      </div>

      <Card title={t("user.progress")} aside={t("user.progressTotal", { done, total: all })}>
        <ul className="grid gap-3 border-t px-4 py-4 sm:px-5">
          {u.stages.map((s) => {
            const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
            return (
              <li
                key={s.stage}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 text-[0.85rem] sm:grid-cols-[6rem_minmax(0,1fr)_7rem]"
              >
                <span className="font-semibold">{t("user.stage", { number: s.stage })}</span>
                <span
                  role="progressbar"
                  aria-label={t("user.stage", { number: s.stage })}
                  aria-valuenow={s.done}
                  aria-valuemin={0}
                  aria-valuemax={s.total}
                  className="h-2 overflow-hidden rounded-full bg-muted max-sm:col-span-2 max-sm:row-start-2"
                >
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </span>
                <span className="text-right text-muted-foreground tabular-nums">
                  {s.done}/{s.total} · {pct}%
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title={t("nav.orders")} aside={u.orders.length > 0 && t("user.ordersCount", { count: u.orders.length })}>
        {u.orders.length === 0 ? (
          <p className="border-t px-4 py-6 text-[0.9rem] text-muted-foreground sm:px-5">{t("user.noOrders")}</p>
        ) : (
          <ul>
            {u.orders.map((o) => (
              <li
                key={o.orderId}
                className="grid gap-x-5 gap-y-1.5 border-t px-4 py-3.5 text-[0.85rem] sm:px-5 md:grid-cols-[7rem_minmax(0,1fr)_auto] md:items-center"
              >
                <span>
                  <Chip tone={orderTone[o.status]}>{t(`status.${o.status}`)}</Chip>
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="text-muted-foreground tabular-nums">
                    {dateTime(o.createdAt)} · {method(o.paymentType)}
                  </span>
                  <span className="truncate font-mono text-[0.8rem] text-muted-foreground" title={o.orderId}>
                    {o.orderId}
                  </span>
                </span>
                <span className="grid gap-0.5 tabular-nums md:text-right">
                  <span className="text-[1rem] font-semibold">{rupiah(o.amount)}</span>
                  {o.code ? (
                    <span className="text-[0.8rem] text-muted-foreground">
                      <s>{rupiah(o.listPrice ?? o.amount + o.discount)}</s> −{rupiah(o.discount)} ·{" "}
                      {o.marketer ? (
                        <Link href={`/admin/marketers/${o.marketer.id}`} className={`${link} font-mono`}>
                          {o.code}
                        </Link>
                      ) : (
                        <span className="font-mono">{o.code}</span>
                      )}
                    </span>
                  ) : (
                    <span className="text-[0.8rem] text-muted-foreground">{t("user.noCode")}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={t("user.grants")}>
        {u.grants.length === 0 ? (
          <p className="border-t px-4 py-6 text-[0.9rem] text-muted-foreground sm:px-5">{t("user.noGrants")}</p>
        ) : (
          <ul>
            {u.grants.map((g) => (
              <li
                key={g.id}
                className="grid gap-x-5 gap-y-1 border-t px-4 py-3 text-[0.85rem] sm:px-5 md:grid-cols-[8rem_minmax(0,1fr)_auto] md:items-baseline"
              >
                <span
                  className={g.days > 0 ? "font-semibold text-success tabular-nums" : "font-semibold text-destructive"}
                >
                  {g.days > 0 ? t("user.granted", { days: g.days }) : t("user.revoked", { days: -g.days })}
                </span>
                <span className="break-words">{g.reason}</span>
                <span className="text-muted-foreground tabular-nums md:text-right">
                  {t("user.grantBy", { name: g.by, date: dateTime(g.createdAt) })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
