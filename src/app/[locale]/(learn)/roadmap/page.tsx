import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { flatLessons } from "@/components/lesson/lesson-nav";
import { RoadmapTree, type TreeStage } from "@/components/roadmap/roadmap-tree";
import { continueLesson } from "@/lib/continue";
import { getLessonIndex, getProgress } from "@/lib/lessons";
import { pageMeta } from "@/lib/seo";

type Locale = "id" | "en";

/**
 * Which stages each stage builds on. HTML & CSS uses no Python, so it needs nothing; advanced HTML & CSS (Tailwind)
 * builds on it; Flask needs both lines. Data analysis branches off after Stage 3: it needs Python, not the web.
 */
const NEEDS: Record<number, number[]> = { 1: [], 2: [1], 3: [2], 4: [], 5: [4], 6: [3, 5], 7: [3] };

export async function generateMetadata({ params }: PageProps<"/[locale]/roadmap">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Roadmap" });
  return pageMeta({ locale, path: "/roadmap", title: t("title"), description: t("body") });
}

export default async function RoadmapPage({ params }: PageProps<"/[locale]/roadmap">) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Roadmap" });
  return (
    <div className="grid gap-8">
      <div className="grid max-w-[640px] gap-2">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{t("title")}</h1>
        <p className="text-[1.05rem] text-muted-foreground">{t("body")}</p>
      </div>
      {/* Progress and locks depend on the visitor, so the path streams in per request. */}
      <Suspense fallback={<p className="text-muted-foreground">{t("loading")}</p>}>
        <Path locale={locale} />
      </Suspense>
    </div>
  );
}

async function Path({ locale }: { locale: Locale }) {
  const [t, tl, index, progress] = await Promise.all([
    getTranslations({ locale, namespace: "Roadmap" }),
    getTranslations({ locale, namespace: "Lessons" }),
    getLessonIndex(locale),
    getProgress(), // null when signed out: no progress shown
  ]);
  const copy = t.raw("stages") as { why: string; after: string; skills: string[] }[];
  const done = new Set(progress?.completed.map((c) => c.slug) ?? []);
  const next = progress ? continueLesson(flatLessons(index), progress.completed) : null;
  const stages: TreeStage[] = index.stages.map((stage) => {
    const lessons = stage.modules.flatMap((m) => m.lessons);
    const unfinished = (ls: typeof lessons) => (ls.find((l) => !done.has(l.slug)) ?? ls[0])!.slug;
    return {
      stage: stage.stage,
      title: stage.title,
      isFree: stage.isFree,
      locked: lessons.every((l) => l.locked),
      total: lessons.length,
      done: lessons.filter((l) => done.has(l.slug)).length,
      target: unfinished(lessons),
      here: next !== null && lessons.some((l) => l.slug === next.slug),
      needs: NEEDS[stage.stage] ?? [],
      ...(copy[stage.stage - 1] ?? { why: "", after: "", skills: [] }),
      modules: stage.modules.map((m) => ({
        id: m.id,
        title: m.title,
        total: m.lessons.length,
        done: m.lessons.filter((l) => done.has(l.slug)).length,
        target: unfinished(m.lessons),
      })),
    };
  });
  const keys = [
    "why",
    "after",
    "needs",
    "needsNone",
    "unlocks",
    "anyTime",
    "start",
    "resume",
    "done",
    "locked",
    "tree",
    "pythonPath",
    "webPath",
    "dataPath",
    "modules",
    "here",
    "select",
    "progress",
    "lessons",
  ] as const;
  return (
    <RoadmapTree
      stages={stages}
      signedIn={progress !== null}
      labels={{
        ...(Object.fromEntries(keys.map((k) => [k, t.raw(k) as string])) as Record<(typeof keys)[number], string>),
        stage: tl.raw("stage") as string,
        free: tl("free"),
      }}
    />
  );
}
