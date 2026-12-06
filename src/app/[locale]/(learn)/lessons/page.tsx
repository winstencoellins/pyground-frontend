import { ArrowRight, Clock, Lock } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { stageVisuals } from "@/components/landing/data";
import { flatLessons } from "@/components/lesson/lesson-nav";
import { isCheckpoint, Tick } from "@/components/progress/tick";
import { continueLesson } from "@/lib/continue";
import { getLessonIndex, getProgress } from "@/lib/lessons";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Locale = "id" | "en";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Lessons" });
  return pageMeta({ locale, path: "/lessons", title: t("title"), description: t("body") });
}

export default async function LessonsPage({ params }: PageProps<"/[locale]/lessons">) {
  const locale = (await params).locale as Locale;
  const [t, r] = await Promise.all([
    getTranslations({ locale, namespace: "Lessons" }),
    getTranslations({ locale, namespace: "Roadmap" }),
  ]);
  return (
    <div className="grid gap-10">
      <div className="grid max-w-[640px] gap-2">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{t("title")}</h1>
        <p className="text-[1.05rem] text-muted-foreground">{t("body")}</p>
        <Link
          href="/roadmap"
          className="inline-flex w-fit items-center gap-1.5 text-[0.95rem] font-semibold text-primary-text underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          {r("seeRoadmap")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {/* Locked flags depend on the visitor's pass, so the list streams in per request. */}
      <Suspense fallback={<p className="text-muted-foreground">{t("loading")}</p>}>
        <LessonList locale={locale} />
      </Suspense>
    </div>
  );
}

async function LessonList({ locale }: { locale: Locale }) {
  const [t, st, index, progress] = await Promise.all([
    getTranslations({ locale, namespace: "Lessons" }),
    getTranslations({ locale, namespace: "Stages" }),
    getLessonIndex(locale),
    getProgress(), // null when signed out: the list then shows no progress
  ]);
  const completed = progress?.completed ?? [];
  const done = new Set(completed.map((c) => c.slug));
  const next = progress ? continueLesson(flatLessons(index), completed) : null;
  // Announced stages with no lessons yet; their copy lives with the landing page's curriculum.
  const upcoming = (st.raw("items") as { title: string; summary: string }[])
    .map((s, i) => ({ ...s, number: i + 1 }))
    .filter((_, i) => stageVisuals[i]?.status === "soon");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
      {index.stages.map((stage) => {
        const lessons = stage.modules.flatMap((m) => m.lessons);
        const count = lessons.filter((l) => done.has(l.slug)).length;
        const locked = lessons.every((l) => l.locked);
        return (
          <section
            key={stage.stage}
            aria-labelledby={`stage-${stage.stage}`}
            className="grid grid-cols-[minmax(0,1fr)] gap-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div className="grid gap-0.5">
                <h2 id={`stage-${stage.stage}`} className="text-[1.5rem] font-semibold tracking-[-0.02em]">
                  {stage.title}
                </h2>
                <p className="flex flex-wrap items-center gap-x-2 text-[0.88rem] text-muted-foreground">
                  {t("stage", { number: stage.stage })} ·{" "}
                  {progress
                    ? t("stageProgress", { done: count, total: lessons.length })
                    : t("lessonsCount", { count: lessons.length })}
                  {stage.isFree && (
                    <span className="rounded-full bg-highlight px-2 py-0.5 text-[0.72rem] font-semibold text-highlight-foreground">
                      {t("free")}
                    </span>
                  )}
                </p>
              </div>
              {locked ? (
                <span className="flex items-center gap-1.5 text-[0.88rem] text-muted-foreground">
                  <Lock className="size-4" aria-hidden /> {t("locked")}
                </span>
              ) : (
                progress && (
                  <span className="text-[1.05rem] font-semibold tabular-nums">
                    {Math.round((count / lessons.length) * 100)}%
                  </span>
                )
              )}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))]">
              {stage.modules.map((mod) => (
                <div key={mod.id} className="rounded-[20px] border bg-card p-4 sm:p-5">
                  <div className="mb-2 flex items-baseline justify-between gap-3 px-2">
                    <h3 className="font-semibold">{mod.title}</h3>
                    {progress && (
                      <span className="text-[0.82rem] text-muted-foreground tabular-nums">
                        {mod.lessons.filter((l) => done.has(l.slug)).length}/{mod.lessons.length}
                      </span>
                    )}
                  </div>
                  <ol className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
                    {mod.lessons.map((lesson) => {
                      const state = done.has(lesson.slug) ? "done" : lesson.slug === next?.slug ? "next" : "todo";
                      return (
                        <li key={lesson.slug}>
                          <Link
                            href={`/lessons/${lesson.slug}`}
                            aria-current={state === "next" ? "step" : undefined}
                            className={cn(
                              "flex min-h-11 items-center gap-3 rounded-xl px-2 py-2 text-[0.93rem] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                              state === "next" && "bg-primary/8 font-semibold hover:bg-primary/12",
                            )}
                          >
                            <Tick
                              state={state}
                              checkpoint={isCheckpoint(lesson.slug)}
                              locked={lesson.locked}
                              size="md"
                            />
                            <span className="min-w-0 flex-1">
                              {lesson.title}
                              {state !== "todo" && (
                                <span className="sr-only"> ({state === "done" ? t("doneLabel") : t("next")})</span>
                              )}
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5 text-[0.8rem] font-normal text-muted-foreground">
                              {lesson.locked ? (
                                <Lock className="size-3.5" aria-label={t("locked")} />
                              ) : (
                                <>
                                  <Clock className="size-3.5" aria-hidden />
                                  {t("minutes", { count: lesson.estimatedMinutes })}
                                </>
                              )}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        );
      })}
      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming" className="grid gap-5">
          <div className="grid gap-1">
            <h2 id="upcoming" className="text-[1.5rem] font-semibold tracking-[-0.02em]">
              {t("upcoming")}
            </h2>
            <p className="text-[0.9rem] text-muted-foreground">{t("upcomingBody")}</p>
          </div>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))]">
            {upcoming.map((s) => (
              <li key={s.number} className="grid content-start gap-1.5 rounded-[20px] border border-dashed p-5">
                <span className="flex items-center justify-between gap-2 text-[0.8rem] text-muted-foreground">
                  {t("stage", { number: s.number })}
                  <span className="rounded-full border border-dashed px-2.5 py-0.5 text-[0.7rem] font-semibold">
                    {st("status.soon")}
                  </span>
                </span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-[0.88rem] leading-relaxed text-muted-foreground">{s.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
