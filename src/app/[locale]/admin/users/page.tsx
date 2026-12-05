import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Pager, qs, SearchForm } from "@/components/admin/pager";
import { Chip, Empty, FilterLinks, PageHeader, type Tone } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";
const FILTERS = ["all", "active", "none", "admin", "marketer"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/users">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.users") };
}

export default async function AdminUsers({ params, searchParams }: PageProps<"/[locale]/admin/users">) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : undefined;
  const filter = FILTERS.find((f) => f === sp.filter && f !== "all");
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const [t, format, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getFormatter({ locale }),
    (await serverApi()).api.admin.users.get({ query: { q, filter, page, limit: 20 } }),
  ]);
  if (res.error) throw new Error(`admin users failed: ${res.error.status}`);
  const { users, total, limit } = res.data;
  const date = (d: Date | string) => format.dateTime(new Date(d), { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  const now = new Date();
  // Name and email | access | progress | joined: one grid for every row, so the columns line up like a table.
  const row =
    "grid items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,1fr)_11rem_6.5rem_7.5rem_1rem]";

  return (
    <>
      <PageHeader title={t("nav.users")} meta={q ? t("found", { count: total, q }) : t("usersMeta", { count: total })}>
        <SearchForm q={q} placeholder={t("searchUsers")} button={t("search")}>
          {filter && <input type="hidden" name="filter" value={filter} />}
        </SearchForm>
      </PageHeader>

      <FilterLinks
        label={t("users.filterLabel")}
        items={FILTERS.map((f) => ({
          href: `/admin/users${qs({ q, filter: f === "all" ? undefined : f })}`,
          label: t(`users.filter.${f}`),
          current: (filter ?? "all") === f,
        }))}
      />

      {users.length === 0 ? (
        <Empty>{q ? t("noneFor", { q }) : filter ? t("users.noneFiltered") : t("none")}</Empty>
      ) : (
        <div className="overflow-hidden rounded-[22px] border bg-card">
          <div
            aria-hidden
            className={`${row} hidden border-b py-2.5 text-[0.8rem] font-semibold text-muted-foreground md:grid`}
          >
            <span>{t("colUser")}</span>
            <span>{t("colAccess")}</span>
            <span>{t("users.colProgress")}</span>
            <span>{t("colJoined")}</span>
            <span />
          </div>
          <ul>
            {users.map((u) => {
              const until = u.accessUntil ? new Date(u.accessUntil) : null;
              const [tone, access]: [Tone, string] =
                u.role === "ADMIN"
                  ? ["teal", t("admin")]
                  : until && until > now
                    ? ["success", t("accessUntil", { date: date(until) })]
                    : until
                      ? ["quiet", t("expired", { date: date(until) })]
                      : ["neutral", t("noAccess")];
              return (
                <li key={u.id} className="border-t first:border-t-0">
                  <Link
                    href={`/admin/users/${u.id}`}
                    className={`${row} outline-none hover:bg-muted/40 focus-visible:bg-muted/60 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:ring-inset`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-[0.85rem] font-semibold uppercase"
                      >
                        {u.name.trim().charAt(0) || "?"}
                      </span>
                      <span className="grid min-w-0">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-semibold">{u.name}</span>
                          {u.marketerHandle && (
                            <span className="shrink-0 rounded-full bg-primary/10 px-1.5 font-mono text-[0.72rem] leading-5 font-semibold text-primary-text">
                              <span className="sr-only">{t("users.marketerBadge")} </span>
                              {u.marketerHandle}
                            </span>
                          )}
                        </span>
                        <span className="truncate text-[0.85rem] text-muted-foreground">
                          {u.email}
                          {!u.emailVerified && <span className="text-destructive"> · {t("unverified")}</span>}
                        </span>
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 max-md:pl-12">
                      <Chip tone={tone}>{access}</Chip>
                      <span className="text-[0.8rem] text-muted-foreground tabular-nums md:hidden">
                        {t("users.lessonsDone", { count: u.lessonsDone })} · {t("colJoined")} {date(u.createdAt)}
                      </span>
                    </span>
                    <span className="text-[0.85rem] tabular-nums max-md:hidden">
                      {t("users.lessonsDone", { count: u.lessonsDone })}
                    </span>
                    <span className="text-[0.85rem] text-muted-foreground tabular-nums max-md:hidden">
                      {date(u.createdAt)}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground max-md:hidden" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <Pager
        page={page}
        limit={limit}
        total={total}
        href={(p) => `/admin/users${qs({ q, filter, page: p })}`}
        labels={{ prev: t("prev"), next: t("next"), summary: t.raw("pageOf") as string }}
      />
    </>
  );
}
