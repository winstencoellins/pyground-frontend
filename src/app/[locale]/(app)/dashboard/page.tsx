import { ArrowRight, Clock, Flame, Lock, PartyPopper } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { OutlinePill } from "@/components/landing/ui";
import { isCheckpoint, Tick } from "@/components/progress/tick";
import { flatLessons } from "@/components/lesson/lesson-nav";
import { Link } from "@/i18n/navigation";
import { continueLesson } from "@/lib/continue";
import { getLessonIndex, getProgress } from "@/lib/lessons";
import { getMe } from "@/lib/session";
import { cn } from "@/lib/utils";

type Locale = "id" | "en";

// Days are counted in Jakarta time, like the streak on the backend.
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

export async function generateMetadata({ params }: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "App" });
  return { title: t("dashboard.title"), robots: { index: false } };
}

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const locale = (await params).locale as Locale;
  const [t, tl, tAdmin, format, me, index, progress] = await Promise.all([
    getTranslations({ locale, namespace: "App.dashboard" }),
    getTranslations({ locale, namespace: "Lessons" }),
    getTranslations({ locale, namespace: "Admin" }),
    getFormatter({ locale }),
    getMe(),
    getLessonIndex(locale),
    getProgress(),
  ]);
  // AuthGate already checked the session; progress can still fail to load, so fall back to "nothing done".
  const completed = progress?.completed ?? [];
  const done = new Set(completed.map((c) => c.slug));
  const ordered = flatLessons(index);
  const next = continueLesson(ordered, completed);
  const nextStage = next && index.stages.find((s) => s.modules.some((m) => m.lessons.includes(next)));
  const nextModule = next && nextStage?.modules.find((m) => m.lessons.includes(next));
  const streak = progress?.streak ?? { current: 0, longest: 0, activeToday: false };
  const accessUntil = me?.accessUntil ? new Date(me.accessUntil) : null;
  const hasAccess = me?.role === "ADMIN" || (accessUntil !== null && accessUntil > new Date());

  const doneCount = ordered.filter((l) => done.has(l.slug)).length;
  const checkpoints = ordered.filter((l) => isCheckpoint(l.slug));
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * 86_400_000);
    const key = dayKey(date);
    return { date, count: completed.filter((c) => dayKey(new Date(c.completedAt)) === key).length };
  });
  const weekTotal = week.reduce((n, d) => n + d.count, 0);
  const weekMax = Math.max(1, ...week.map((d) => d.count));
  const last = completed.at(-1); // sorted oldest first
  // Whole Jakarta days, so it reads "kemarin" / "yesterday" rather than "1 hari yang lalu".
  const lastDaysAgo = last && (Date.parse(dayKey(now)) - Date.parse(dayKey(new Date(last.completedAt)))) / 86_400_000;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <header className="-order-2 mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="grid gap-1">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">
            {t("greeting", { name: me?.name.split(" ")[0] ?? "" })}
          </h1>
          <p className="text-muted-foreground">
            {hasAccess && accessUntil ? (
              t("accessUntil", {
                date: format.dateTime(accessUntil, { dateStyle: "long", timeZone: "Asia/Jakarta" }),
              })
            ) : hasAccess ? null : (
              <>
                {t("accessFree")}{" "}
                <Link href="/billing" className="font-semibold text-primary-text underline underline-offset-4">
                  {t("getAccess")}
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[0.9rem] text-muted-foreground">
          {lastDaysAgo !== undefined && (
            <p>
              {t("lastStudied", {
                when: new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-lastDaysAgo, "day"),
              })}
            </p>
          )}
          {me?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-[0.85rem] font-semibold text-foreground outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              {tAdmin("open")} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </div>
      </header>

      {/* Four honest numbers */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t("kpiDone")}>
          <dd className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
            {doneCount}
            <span className="text-[1rem] font-medium tracking-normal text-muted-foreground">
              {" "}
              {t("ofTotal", { total: ordered.length })}
            </span>
          </dd>
          <dd className="text-[0.82rem] font-semibold text-highlight-text">
            {t("overall", { percent: progress?.overall ?? 0 })}
          </dd>
        </Stat>
        <Stat label={t("kpiWeek")}>
          <dd className="flex items-end justify-between gap-3">
            <span className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
              {weekTotal}
            </span>
            <ol className="grid grid-cols-7 gap-1" aria-label={t("weekChart")}>
              {week.map((d, i) => {
                const day = format.dateTime(d.date, { weekday: "short", timeZone: "Asia/Jakarta" });
                const initial = format.dateTime(d.date, { weekday: "narrow", timeZone: "Asia/Jakarta" });
                const today = i === 6;
                return (
                  <li
                    key={d.date.toISOString()}
                    title={t("dayCount", { day, count: d.count })}
                    className="grid justify-items-center gap-1"
                  >
                    <span className="flex h-8 items-end" aria-hidden>
                      <span
                        className={cn("w-2.5 rounded-[3px]", d.count ? "bg-highlight" : "bg-border")}
                        style={{ height: d.count ? `${Math.max(25, (d.count / weekMax) * 100)}%` : "3px" }}
                      />
                    </span>
                    <span
                      className={cn(
                        "text-[0.68rem] leading-none",
                        today ? "font-bold text-foreground" : "text-muted-foreground",
                      )}
                      aria-hidden
                    >
                      {initial}
                    </span>
                    <span className="sr-only">{t("dayCount", { day, count: d.count })}</span>
                  </li>
                );
              })}
            </ol>
          </dd>
        </Stat>
        <Stat label={t("streakTitle")}>
          <dd className="flex items-center gap-2 text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
            {t("streakDays", { count: streak.current })}
            <Flame
              className={cn("size-6", streak.current > 0 ? "text-highlight-text" : "text-muted-foreground")}
              aria-hidden
            />
          </dd>
          <dd className="text-[0.82rem] text-muted-foreground">
            {streak.activeToday ? t("streakToday") : streak.current > 0 ? t("streakKeep") : t("streakStart")}
            {streak.longest > streak.current && <> {t("streakLongest", { count: streak.longest })}</>}
          </dd>
        </Stat>
        <Stat label={t("kpiCheckpoints")}>
          <dd className="text-[1.9rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
            {checkpoints.filter((l) => done.has(l.slug)).length}
            <span className="text-[1rem] font-medium tracking-normal text-muted-foreground">
              {" "}
              {t("ofTotal", { total: checkpoints.length })}
            </span>
          </dd>
        </Stat>
      </dl>

      {/* The one next step */}
      <section className="rounded-[22px] bg-band bg-[image:var(--gradient-band)] px-6 py-5 text-band-foreground max-sm:-order-1 sm:px-7">
        {next && nextStage && nextModule ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="grid min-w-0 gap-1">
              <h2 className="text-[1.45rem] leading-tight font-semibold tracking-[-0.02em]">
                {/* Every checkpoint is called "Uji Kemampuan": name its module so the title says which one. */}
                {isCheckpoint(next.slug) ? `${next.title}: ${nextModule.title}` : next.title}
              </h2>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.88rem] text-band-muted">
                <span>
                  {tl("stage", { number: nextStage.stage })}
                  {!isCheckpoint(next.slug) && ` · ${nextModule.title}`}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden /> {tl("minutes", { count: next.estimatedMinutes })}
                </span>
              </p>
              {next.locked && (
                <p className="text-[0.88rem] text-band-muted">
                  {t("lockedHint")}{" "}
                  <Link href="/billing" className="font-semibold text-band-foreground underline underline-offset-4">
                    {t("seePricing")}
                  </Link>
                </p>
              )}
            </div>
            <Link
              href={`/lessons/${next.slug}`}
              className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-band-foreground px-5 text-[0.92rem] font-semibold text-band outline-none hover:bg-band-foreground/90 focus-visible:ring-4 focus-visible:ring-band-foreground/50 sm:ml-auto"
            >
              {next.locked && <Lock className="size-4" aria-label={tl("locked")} />}
              {completed.length ? t("continueCta") : t("startCta")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <p className="flex items-center gap-3 text-[1.3rem] font-semibold tracking-[-0.02em]">
            <PartyPopper className="size-7 shrink-0" aria-hidden /> {t("allDone")}
          </p>
        )}
      </section>

      {/* Every lesson as a tick on its stage */}
      <section aria-labelledby="stages-title" className="mt-4 grid gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="stages-title" className="text-[1.25rem] font-semibold tracking-[-0.02em]">
            {t("stagesTitle")}
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-muted-foreground" aria-hidden>
            <li className="flex items-center gap-1.5">
              <Tick state="done" /> {t("legendDone")}
            </li>
            <li className="flex items-center gap-1.5">
              <Tick state="done" checkpoint /> {t("legendCheckpoint")}
            </li>
            <li className="flex items-center gap-1.5">
              <Tick state="next" /> {t("legendNext")}
            </li>
            <li className="flex items-center gap-1.5">
              <Tick state="todo" /> {t("legendTodo")}
            </li>
          </ul>
        </div>
        <ol className="rounded-[22px] border bg-card px-5 sm:px-6">
          {index.stages.map((stage) => {
            const lessons = stage.modules.flatMap((m) => m.lessons);
            const count = lessons.filter((l) => done.has(l.slug)).length;
            const locked = lessons.every((l) => l.locked);
            return (
              <li
                key={stage.stage}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 border-t py-4 first:border-t-0 sm:grid-cols-[12rem_minmax(0,1fr)_4.5rem] lg:grid-cols-[15rem_minmax(0,1fr)_4.5rem]"
              >
                <div className="grid">
                  <span className="font-semibold">{stage.title}</span>
                  <span className="flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
                    {tl("stage", { number: stage.stage })} · {t("stageCount", { done: count, total: lessons.length })}
                    {stage.isFree && !hasAccess && (
                      <span className="rounded-full bg-highlight px-1.5 text-[0.72rem] font-semibold text-highlight-foreground">
                        {tl("free")}
                      </span>
                    )}
                  </span>
                </div>
                <span className="text-right text-[0.95rem] font-semibold tabular-nums sm:order-last">
                  {locked ? (
                    <Lock className="ml-auto size-4 text-muted-foreground" aria-label={tl("locked")} />
                  ) : (
                    `${Math.round((count / lessons.length) * 100)}%`
                  )}
                </span>
                <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1 sm:col-span-1">
                  {stage.modules.map((m) => (
                    <ol key={m.id} aria-label={m.title} className="flex flex-wrap gap-1">
                      {m.lessons.map((l) => {
                        const state = done.has(l.slug) ? "done" : l.slug === next?.slug ? "next" : "todo";
                        const label = `${l.title}: ${t(`tick.${state}`)}`;
                        return (
                          <li key={l.slug} className="flex">
                            <Link
                              href={`/lessons/${l.slug}`}
                              title={label}
                              aria-label={label}
                              className="rounded-[6px] outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/60 motion-safe:transition-transform"
                            >
                              <Tick state={state} checkpoint={isCheckpoint(l.slug)} locked={l.locked} size="md" />
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
        <OutlinePill href="/lessons">{t("browse")}</OutlinePill>
      </section>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2 rounded-[18px] border bg-card p-4 sm:px-5">
      <dt className="text-[0.85rem] text-muted-foreground">{label}</dt>
      {children}
    </div>
  );
}
