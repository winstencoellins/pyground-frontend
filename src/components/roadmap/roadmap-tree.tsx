"use client";

import { ArrowRight, Check, Lock } from "lucide-react";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn, fill } from "@/lib/utils";

export type TreeStage = {
  stage: number;
  title: string;
  isFree: boolean;
  locked: boolean;
  total: number;
  done: number;
  /** The lesson to open: the first unfinished one (or the first, once all are done). */
  target: string;
  /** The learner's next lesson is in this stage. */
  here: boolean;
  needs: number[];
  why: string;
  after: string;
  skills: string[];
  modules: { id: string; title: string; total: number; done: number; target: string }[];
};

type Labels = Record<
  | "why"
  | "after"
  | "needs"
  | "needsNone"
  | "unlocks"
  | "anyTime"
  | "start"
  | "resume"
  | "done"
  | "locked"
  | "tree"
  | "pythonPath"
  | "webPath"
  | "dataPath"
  | "modules"
  | "here"
  | "select"
  | "progress"
  | "lessons"
  | "stage"
  | "free",
  string
>;

/*
 * Wide screens: where each stage sits on the map, in % of the map's width and height. Three lanes: Python
 * (1 → 2 → 3) in the middle, the web above it (4, which needs no Python, meets Python at Flask) and data below
 * (7, after 3). A stage missing here (a future one) falls back to a row of its own at the end.
 */
const WIDE: Record<number, [number, number]> = {
  1: [10, 54],
  2: [29, 54],
  3: [48, 54],
  4: [29, 20],
  5: [56, 20],
  6: [84, 38],
  7: [70, 86],
};
/** The first stage of each lane carries the lane's name on the wide map. */
const LANE: Record<number, "pythonPath" | "webPath" | "dataPath"> = { 1: "pythonPath", 4: "webPath", 7: "dataPath" };
/**
 * Phones: one stacked column per lane, so boxes can grow (long titles wrap) without colliding. A stage that
 * isn't listed (a future one) joins the last lane.
 */
const LANES: ["pythonPath" | "webPath" | "dataPath", number[]][] = [
  ["pythonPath", [1, 2, 3]],
  ["webPath", [4, 5, 6]],
  ["dataPath", [7]],
];

/** Every stage `n` builds on, directly or not. */
function ancestors(stages: TreeStage[], n: number, seen = new Set<number>()): Set<number> {
  for (const p of stages.find((s) => s.stage === n)?.needs ?? []) {
    if (!seen.has(p)) {
      seen.add(p);
      ancestors(stages, p, seen);
    }
  }
  return seen;
}

function Ring({ value, size = 40 }: { value: number; size?: number }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} className="stroke-muted" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={`${c * value} ${c}`}
        className="stroke-primary transition-[stroke-dasharray] duration-700 motion-reduce:transition-none"
      />
    </svg>
  );
}

export function RoadmapTree({ stages, signedIn, labels }: { stages: TreeStage[]; signedIn: boolean; labels: Labels }) {
  const [selected, setSelected] = useState(() => (stages.find((s) => s.here) ?? stages[0])!.stage);
  const current = stages.find((s) => s.stage === selected)!;
  const before = ancestors(stages, selected);
  const unlocks = stages.filter((s) => s.needs.includes(selected)).map((s) => s.stage);
  const related = (n: number) => n === selected || before.has(n) || unlocks.includes(n);
  const finished = (s: TreeStage) => signedIn && s.done === s.total;
  const title = (n: number) => stages.find((s) => s.stage === n)?.title ?? fill(labels.stage, { number: n });
  const pos = (n: number, map: typeof WIDE, i: number): [number, number] => map[n] ?? [50, 100 + i * 20];

  const edges = stages.flatMap((s) => s.needs.map((from) => ({ from, to: s.stage })));
  const edgeState = (from: number, to: number) =>
    (to === selected || before.has(to)) && (from === selected || before.has(from))
      ? "path" // on the way to the selected stage
      : from === selected
        ? "next"
        : "idle";

  const lines = (map: typeof WIDE) => (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
      {edges.map(({ from, to }) => {
        const i = stages.findIndex((s) => s.stage === to);
        const [x1, y1] = pos(from, map, i);
        const [x2, y2] = pos(to, map, i);
        const d = `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
        const state = edgeState(from, to);
        const src = stages.find((s) => s.stage === from);
        return (
          <path
            key={`${from}-${to}`}
            d={d}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            className={cn(
              "transition-[stroke,stroke-width,opacity] duration-300 motion-reduce:transition-none",
              state === "path" && "stroke-primary [stroke-width:3]",
              state === "next" && "roadmap-flow stroke-primary [stroke-width:2.5] [stroke-dasharray:6_6]",
              state === "idle" &&
                (src && finished(src)
                  ? "stroke-primary/50 [stroke-width:2]"
                  : "stroke-border [stroke-width:2] [stroke-dasharray:4_6]"),
            )}
          />
        );
      })}
    </svg>
  );

  /** One stage on the map. row: the phone layout (number on the left, text beside it). */
  const node = (s: TreeStage, row = false) => {
    const done = finished(s);
    // Needs from another lane (e.g. Flask after Intermediate), spelled out where no line can show them.
    const prev = LANES.find(([, l]) => l.includes(s.stage))?.[1];
    const crossNeeds = row ? s.needs.filter((n) => !prev || prev[prev.indexOf(s.stage) - 1] !== n) : [];
    return (
      <button
        type="button"
        aria-pressed={s.stage === selected}
        aria-controls="roadmap-detail"
        onClick={() => setSelected(s.stage)}
        className={cn(
          "relative w-full rounded-[18px] border bg-card transition-[box-shadow,border-color,translate] duration-300 outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-ring/50 motion-reduce:transition-none [&>*]:transition-opacity",
          row
            ? "flex items-center gap-3 px-3 py-3 text-left"
            : "grid justify-items-center gap-1.5 px-2.5 pt-3 pb-2.5 text-center",
          s.stage === selected
            ? "border-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
            : "hover:border-foreground/30",
          !related(s.stage) && "[&>*]:opacity-50 hover:[&>*]:opacity-100",
        )}
      >
        {s.here && (
          <span
            className={cn(
              "absolute -top-2.5 rounded-full bg-highlight px-2 py-0.5 text-[0.68rem] font-semibold whitespace-nowrap text-highlight-foreground",
              row && "right-3",
            )}
          >
            {labels.here}
          </span>
        )}
        <span
          className={cn(
            "relative grid size-10 shrink-0 place-items-center rounded-full text-[0.95rem] font-semibold tabular-nums",
            done && "bg-primary text-primary-foreground",
          )}
        >
          {!done && <Ring value={signedIn ? s.done / s.total : 0} />}
          {done ? <Check className="size-5" strokeWidth={3} aria-hidden /> : s.stage}
        </span>
        <span className={cn("grid gap-1", row ? "min-w-0 flex-1" : "justify-items-center")}>
          <span className="text-[0.88rem] leading-tight font-semibold">{s.title}</span>
          <span className="flex items-center gap-1 text-[0.75rem] text-muted-foreground tabular-nums">
            {s.locked && <Lock className="size-3" aria-label={labels.locked} />}
            {signedIn ? `${s.done}/${s.total}` : fill(labels.lessons, { count: s.total })}
            {s.isFree && <span className="ml-1 font-semibold text-highlight-text">{labels.free}</span>}
          </span>
          {crossNeeds.length > 0 && (
            <span className="text-[0.75rem] text-muted-foreground">
              {labels.needs}: {crossNeeds.map(title).join(", ")}
            </span>
          )}
        </span>
      </button>
    );
  };

  const placed = new Set(LANES.flatMap(([, l]) => l));
  const lanes = LANES.map(
    ([key, l], i) =>
      [
        key,
        [
          ...l.filter((n) => stages.some((s) => s.stage === n)),
          ...(i === LANES.length - 1 ? stages.map((s) => s.stage).filter((n) => !placed.has(n)) : []),
        ],
      ] as const,
  ).filter(([, l]) => l.length > 0);

  return (
    <div className="grid gap-6">
      <div role="group" aria-label={labels.tree} className="rounded-[22px] border bg-card">
        {/* Phones: lanes stacked top to bottom, each a column of stages joined by a short line. */}
        <div className="grid gap-6 px-4 pt-5 pb-2 lg:hidden">
          {lanes.map(([key, l]) => (
            <section key={key} aria-label={labels[key]} className="grid gap-3">
              <span className="inline-flex h-6 w-fit items-center rounded-full bg-muted px-2.5 text-[0.72rem] font-semibold text-muted-foreground">
                {labels[key]}
              </span>
              <ol className="grid">
                {l.map((n, k) => {
                  const s = stages.find((x) => x.stage === n)!;
                  const next = l[k + 1];
                  const state =
                    next !== undefined && stages.find((x) => x.stage === next)?.needs.includes(n)
                      ? edgeState(n, next)
                      : null;
                  return (
                    <li key={n} className="grid">
                      {node(s, true)}
                      {next !== undefined && (
                        // The link to the next stage in this lane, under the number's ring.
                        <span
                          aria-hidden
                          className={cn(
                            "ml-[2.15rem] h-4 w-0.5 rounded-full transition-colors duration-300",
                            state === "path" || state === "next" ? "bg-primary" : "bg-border",
                          )}
                        />
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
        {/* Wide screens, the map: lines underneath, one button per stage on top. */}
        <div className="relative mx-6 mt-2 h-[470px] max-lg:hidden">
          {lines(WIDE)}
          {stages.map((s, i) => {
            const [wx, wy] = pos(s.stage, WIDE, i);
            const lane = LANE[s.stage];
            return (
              <div
                key={s.stage}
                style={{ "--wx": `${wx}%`, "--wy": `${wy}%` } as React.CSSProperties}
                className="absolute top-(--wy) left-(--wx) w-[9.5rem] -translate-1/2"
              >
                {lane && (
                  // Pinned to its lane's first stage, so it can't drift away from (or under) the boxes.
                  <span className="absolute bottom-full left-0 mb-3.5 inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-[0.72rem] font-semibold whitespace-nowrap text-muted-foreground">
                    {labels[lane]}
                  </span>
                )}
                {node(s)}
              </div>
            );
          })}
        </div>
        <p className="border-t px-5 py-3 text-[0.85rem] text-muted-foreground">{labels.select}</p>
      </div>

      <Detail
        key={current.stage}
        stage={current}
        finished={finished(current)}
        signedIn={signedIn}
        unlocks={unlocks}
        title={title}
        onSelect={setSelected}
        labels={labels}
      />
    </div>
  );
}

function Detail({
  stage: s,
  finished,
  signedIn,
  unlocks,
  title,
  onSelect,
  labels,
}: {
  stage: TreeStage;
  finished: boolean;
  signedIn: boolean;
  unlocks: number[];
  title: (n: number) => string;
  onSelect: (n: number) => void;
  labels: Labels;
}) {
  const chip =
    "inline-flex h-8 items-center rounded-full border px-3 text-[0.82rem] font-medium outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50";
  return (
    <section
      id="roadmap-detail"
      aria-labelledby="roadmap-detail-title"
      className="grid animate-in gap-5 rounded-[22px] border bg-card p-5 duration-300 fade-in slide-in-from-bottom-1 motion-reduce:animate-none sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="grid gap-0.5">
          <h2 id="roadmap-detail-title" className="text-[1.45rem] font-semibold tracking-[-0.02em]">
            {s.title}
          </h2>
          <p className="text-[0.88rem] text-muted-foreground tabular-nums">
            {fill(labels.stage, { number: s.stage })} ·{" "}
            {signedIn
              ? fill(labels.progress, { done: s.done, total: s.total })
              : fill(labels.lessons, { count: s.total })}
          </p>
        </div>
        <Link
          href={`/lessons/${s.target}`}
          className={cn(
            "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[0.88rem] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
            s.done > 0 && !finished
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "border hover:border-foreground/40",
          )}
        >
          {s.locked && <Lock className="size-3.5" aria-label={labels.locked} />}
          {finished ? labels.done : s.done > 0 ? labels.resume : labels.start}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-1">
          <h3 className="text-[0.9rem] font-semibold">{labels.why}</h3>
          <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{s.why}</p>
        </div>
        <div className="grid content-start gap-1">
          <h3 className="text-[0.9rem] font-semibold">{labels.after}</h3>
          <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{s.after}</p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-1.5">
        {s.skills.map((skill) => (
          <li
            key={skill}
            className="inline-flex h-7 items-center rounded-full bg-muted px-2.5 text-[0.8rem] font-medium"
          >
            {skill}
          </li>
        ))}
      </ul>

      {s.needs.length === 0 && s.stage > 1 && (
        <p className="rounded-xl bg-primary/8 px-3.5 py-2.5 text-[0.88rem] leading-relaxed">{labels.anyTime}</p>
      )}

      <div className="grid gap-2">
        <h3 className="text-[0.9rem] font-semibold">{labels.modules}</h3>
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-1 sm:grid-cols-2">
          {s.modules.map((m, i) => {
            const full = signedIn && m.done === m.total;
            return (
              <li key={m.id}>
                <Link
                  href={`/lessons/${m.target}`}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-2.5 py-2 text-[0.9rem] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full text-[0.75rem] font-semibold tabular-nums",
                      full ? "bg-primary text-primary-foreground" : "bg-muted",
                    )}
                  >
                    {full ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="truncate font-medium">{m.title}</span>
                    {signedIn && (
                      <span className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${(m.done / m.total) * 100}%` }}
                        />
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-[0.78rem] text-muted-foreground tabular-nums">
                    {signedIn ? `${m.done}/${m.total}` : m.total}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-[0.85rem]">
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted-foreground">{labels.needs}:</span>
          {s.needs.length === 0 ? (
            <span className="font-medium">{labels.needsNone}</span>
          ) : (
            s.needs.map((n) => (
              <button key={n} type="button" onClick={() => onSelect(n)} className={chip}>
                {title(n)}
              </button>
            ))
          )}
        </p>
        {unlocks.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground">{labels.unlocks}:</span>
            {unlocks.map((n) => (
              <button key={n} type="button" onClick={() => onSelect(n)} className={chip}>
                {title(n)}
              </button>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
