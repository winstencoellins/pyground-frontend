import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { qs } from "@/components/admin/pager";
import { FilterLinks, PageHeader } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { serverApi } from "@/lib/api-server";

type Locale = "id" | "en";
const STAGES = [1, 2, 3, 4, 5, 6, 7] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/lessons">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "Admin" });
  return { title: t("nav.lessons") };
}

/** Lesson completions and quiz scores, all time: where students drop off. */
export default async function AdminLessons({ params, searchParams }: PageProps<"/[locale]/admin/lessons">) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  // One stage at a time by default (113 lessons is a long page); ?stage=all shows the whole course.
  const stage = sp.stage === "all" ? undefined : (STAGES.find((s) => s === Number(sp.stage)) ?? 1);
  const [t, res] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    (await serverApi()).api.admin.stats.get({ query: {} }),
  ]);
  if (res.error) throw new Error(`admin stats failed: ${res.error.status}`);
  const all = res.data.lessons;
  const lessons = stage ? all.filter((l) => l.stage === stage) : all;
  // Completion bars share one scale across the whole course, so drop-off between stages stays visible.
  const most = Math.max(1, ...all.map((l) => l.completions));
  const groups = STAGES.filter((n) => !stage || n === stage).map((n) => ({
    stage: n,
    rows: lessons.filter((l) => l.stage === n),
  }));

  return (
    <>
      <PageHeader title={t("lessonsTitle")} meta={t("lessonsNote")} />
      <FilterLinks
        label={t("colStage")}
        items={[
          { href: `/admin/lessons${qs({ stage: "all" })}`, label: t("allStages"), current: !stage },
          ...STAGES.map((n) => ({
            href: `/admin/lessons${qs({ stage: n === 1 ? undefined : n })}`,
            label: `${t("colStage")} ${n}`,
            current: n === stage,
          })),
        ]}
      />
      <div className="overflow-hidden rounded-[22px] border bg-card">
        <table className="w-full border-collapse text-left text-[0.85rem]">
          <thead className="border-b text-[0.8rem] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold sm:px-5">{t("colLesson")}</th>
              <th className="px-4 py-3 text-right font-semibold sm:w-56">{t("colCompletions")}</th>
              <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">{t("colQuiz")}</th>
              <th className="px-4 py-3 text-right font-semibold sm:px-5">{t("colScore")}</th>
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.stage}>
              <tr className="bg-muted/60">
                <th colSpan={4} scope="colgroup" className="px-4 py-2 text-[0.8rem] font-semibold sm:px-5">
                  {t("colStage")} {g.stage}
                  <span className="ml-2 font-normal text-muted-foreground tabular-nums">
                    {t("lessonCount", { count: g.rows.length })}
                  </span>
                </th>
              </tr>
              {g.rows.map((l) => (
                <tr key={l.slug} className="border-t first:border-t-0">
                  <td className="px-4 py-2.5 sm:px-5">
                    <Link
                      href={`/lessons/${l.slug}`}
                      className="font-medium underline-offset-4 outline-none hover:underline focus-visible:underline"
                    >
                      {l.title}
                    </Link>
                    {/* Checkpoints share a title, so the module says which one this is. */}
                    <span className="block text-[0.8rem] text-muted-foreground">{l.module}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center justify-end gap-3">
                      <span aria-hidden className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:block">
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${(l.completions / most) * 100}%` }}
                        />
                      </span>
                      <span className="w-8 text-right tabular-nums">{l.completions}</span>
                    </span>
                  </td>
                  <td className="hidden px-4 py-2.5 text-right tabular-nums sm:table-cell">{l.quizAttempts}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums sm:px-5">
                    {l.avgQuizScore === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      `${Math.round(l.avgQuizScore)}%`
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </>
  );
}
