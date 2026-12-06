import { Check, Flame, Languages, ListChecks, Play, Terminal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { landingOnly } from "@/config/routes";
import { DashboardMock } from "./dashboard-mock";
import { stageVisuals, type StageShape, type StageStatus } from "./data";
import { LearnTicker } from "./learn-ticker";
import { PassPrice } from "./pass-price";
import { PlaygroundDemo } from "./playground-demo";
import { Chip, Container, OutlinePill, order, PillLink, SectionTitle } from "./ui";

// Lists in the message files are read with t.raw(); their shapes are fixed by messages/id.json.
type Item = { title: string; body: string };

/* ---------------------------------------------------------------- hero */

export function Hero() {
  const t = useTranslations("Hero");
  const ticker = useTranslations("Ticker");
  const points = t.raw("points") as string[];

  return (
    <section className="relative overflow-x-clip pt-12 pb-16 lg:pt-16">
      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
        {/* left: pitch */}
        <div className="grid min-w-0 content-center gap-6">
          <Chip tag={t("chipTag")} className="motion-enter">
            {t("chip")}
          </Chip>
          <h1 className="motion-enter text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] [--i:1]">
            {t("title")}
          </h1>
          <p className="motion-enter max-w-[30em] text-[1.05rem] leading-relaxed text-muted-foreground [--i:2]">
            {t("body")}
          </p>
          {!landingOnly && (
            <PillLink href="/sign-up" className="motion-enter [--i:3]">
              {t("cta")}
            </PillLink>
          )}
          <ul className="motion-enter mt-4 grid gap-1.5 text-sm text-muted-foreground [--i:4]">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="size-4 text-highlight-text" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* center: the product itself, on a soft glow */}
        <div className="motion-enter relative min-w-0 [--i:2]">
          <div
            aria-hidden
            className="absolute inset-x-[-10%] top-[8%] bottom-[-6%] -z-10 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_22%,transparent),transparent),radial-gradient(circle_at_85%_80%,color-mix(in_srgb,var(--highlight)_28%,transparent),transparent_45%)] blur-2xl"
          />
          <PlaygroundDemo />
        </div>

        {/* right: floating cards + statement */}
        <div className="grid min-w-0 content-between gap-8 lg:self-stretch lg:py-2">
          <div className="motion-enter [--i:4]">
            <LearnTicker label={ticker("label")} items={ticker.raw("items") as string[]} />
          </div>
          <div className="motion-enter grid gap-5 [--i:6]">
            <div className="rounded-2xl border bg-card p-4 shadow-[0_18px_40px_-24px_rgb(10_31_28/0.45)]">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[0.8rem] text-muted-foreground">{t("progressLabel")}</p>
                <p className="text-[1.7rem] leading-none font-semibold tracking-tight tabular-nums">64%</p>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="motion-grow bg-brand-gradient h-full w-[64%] rounded-full [--i:6]" />
              </div>
              <p className="mt-2 flex items-center justify-end gap-1 text-[0.75rem] font-semibold text-highlight-text">
                <Flame className="size-3.5" aria-hidden /> {t("streak", { days: 5 })}
              </p>
            </div>
            <p className="text-[clamp(1.7rem,2.6vw,2.2rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
              {t("statement")}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- topic strip */

export function TopicStrip() {
  const t = useTranslations("Topics");
  return (
    <section aria-labelledby="topics-h" className="pb-20">
      <Container className="grid justify-items-center gap-4">
        <p id="topics-h" className="text-[0.72rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
          {t("label")}
        </p>
        {/* 12 topics fill rows of 2/3/4/6 evenly; the 1px gap over a border-colored list draws the cell lines.
            Only the cell's content reveals, so the cells stay solid while it animates in. */}
        <ul className="grid w-full max-w-[1100px] grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {(t.raw("items") as string[]).map((item, i) => (
            <li key={item} className="grid place-items-center bg-card px-3 py-3.5">
              <span
                // Third steps: twelve chips at full steps would push the last ones' reveal past its range.
                style={order(i / 3)}
                className="motion-reveal flex items-center gap-2 text-center text-[0.85rem] font-semibold text-balance sm:whitespace-nowrap"
              >
                <Terminal className="size-3.5 shrink-0 text-primary-text" aria-hidden />
                {item}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- why */

const featureIcons = [Play, Languages, ListChecks, Flame];
const iconTint = [
  "bg-primary/10 text-primary-text",
  "bg-highlight/10 text-highlight-text",
  "bg-primary/10 text-primary-text",
  "bg-highlight/10 text-highlight-text",
];

export function Why() {
  const t = useTranslations("Why");
  return (
    <section id="cara" className="scroll-mt-20 py-16">
      <Container>
        <SectionTitle
          center
          tag={t("tag")}
          label={t("label")}
          title={
            <>
              {t("title1")}
              <br />
              {t("title2")}
            </>
          }
        >
          {t("body")}
        </SectionTitle>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(t.raw("features") as Item[]).map((f, i) => {
            const Icon = featureIcons[i]!;
            return (
              <article
                key={f.title}
                style={order(i)}
                className="motion-reveal grid content-start gap-14 rounded-[20px] border bg-card p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-28px_rgb(10_31_28/0.45)]"
              >
                <span className={cn("grid size-11 place-items-center rounded-xl", iconTint[i])}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="grid gap-1.5">
                  <h3 className="text-[1.05rem] font-semibold tracking-tight">{f.title}</h3>
                  <p className="text-[0.9rem] leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- product overview */

export function Overview() {
  const t = useTranslations("Overview");
  return (
    <section className="overflow-x-clip py-16">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="grid gap-7">
          <SectionTitle tag={t("tag")} label={t("label")} title={t("title")}>
            {t("body")}
          </SectionTitle>
          {!landingOnly && <PillLink href="/sign-up">{t("cta")}</PillLink>}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.88rem]">
            {(t.raw("points") as string[]).map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="grid size-4 place-items-center rounded-full bg-highlight text-highlight-foreground">
                  <Check className="size-2.5" strokeWidth={3} aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        {/* Bleeds past the right edge on wide screens; scrolls sideways inside its own box on phones. */}
        <div className="motion-reveal -mr-4 overflow-x-auto pb-4 [--i:1] sm:-mr-6 lg:overflow-visible lg:pb-0">
          <DashboardMock />
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- stages */

function Shape({ kind }: { kind: StageShape }) {
  const base = "drop-shadow-[0_18px_18px_rgb(10_31_28/0.25)]";
  if (kind === "sphere")
    return (
      <div
        className={cn(base, "size-24 rounded-full")}
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #fff 0 8%, color-mix(in srgb, var(--primary) 35%, #fff) 30%, var(--primary) 78%)",
        }}
      />
    );
  if (kind === "ring")
    return (
      <div
        className={cn(base, "size-24 rounded-full border-[16px]")}
        style={{
          borderColor: "color-mix(in srgb, var(--primary) 70%, #fff)",
          transform: "perspective(240px) rotateX(55deg) rotateZ(-20deg)",
          boxShadow: "inset 0 6px 10px rgb(255 255 255 / 0.6)",
        }}
      />
    );
  if (kind === "blocks")
    return (
      <div className={cn(base, "grid grid-cols-3 gap-1.5")}>
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className="size-7 rounded-md"
            style={{
              background: `color-mix(in srgb, var(--primary) ${30 + ((i * 37) % 60)}%, #fff)`,
              boxShadow: "inset 0 1px 2px rgb(255 255 255 / 0.7)",
            }}
          />
        ))}
      </div>
    );
  if (kind === "frame")
    // A browser window: the page you build in the HTML & CSS stage.
    return (
      <div className={cn(base, "grid w-28 gap-1.5 overflow-hidden rounded-xl bg-card p-2 pt-0")}>
        <div
          className="-mx-2 flex gap-1 px-2 py-1.5"
          style={{ background: "color-mix(in srgb, var(--primary) 70%, #fff)" }}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-white/80" />
          ))}
        </div>
        <span className="h-2.5 w-3/4 rounded-sm" style={{ background: "var(--primary)" }} />
        <span className="h-1.5 rounded-sm bg-muted-foreground/25" />
        <span className="h-1.5 w-5/6 rounded-sm bg-muted-foreground/25" />
        <div className="grid grid-cols-2 gap-1.5">
          <span className="h-6 rounded-md" style={{ background: "color-mix(in srgb, var(--primary) 35%, #fff)" }} />
          <span className="h-6 rounded-md" style={{ background: "var(--highlight)" }} />
        </div>
      </div>
    );
  if (kind === "chips")
    // Utility classes stacking up into a design: the advanced (Tailwind) stage.
    return (
      <div className={cn(base, "grid w-28 justify-items-start gap-1.5")}>
        {[
          ["w-16", "var(--primary)"],
          ["w-24", "color-mix(in srgb, var(--primary) 45%, #fff)"],
          ["w-12", "var(--highlight)"],
          ["w-20", "color-mix(in srgb, var(--primary) 70%, #fff)"],
        ].map(([w, bg], i) => (
          <span
            key={i}
            className={cn("h-5 rounded-full shadow-[inset_0_1px_2px_rgb(255_255_255/0.6)]", w)}
            style={{ background: bg, marginLeft: `${(i % 2) * 12}px` }}
          />
        ))}
      </div>
    );
  if (kind === "bars")
    // A bar chart: what the data analysis stage draws.
    return (
      <div
        className={cn(
          base,
          "flex h-24 w-28 items-end gap-1.5 border-b-2 border-l-2 border-muted-foreground/40 p-1.5 pt-0",
        )}
      >
        {[45, 70, 55, 100].map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-md"
            style={{
              height: `${h}%`,
              background: i === 3 ? "var(--highlight)" : `color-mix(in srgb, var(--primary) ${40 + i * 20}%, #fff)`,
            }}
          />
        ))}
      </div>
    );
  if (kind === "table")
    // Rows and columns: the SQL stage.
    return (
      <div className={cn(base, "grid w-28 grid-cols-3 gap-1 rounded-xl bg-card p-2")}>
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="h-3.5 rounded-sm"
            style={{
              background:
                i < 3
                  ? "var(--primary)"
                  : i === 7
                    ? "var(--highlight)"
                    : "color-mix(in srgb, var(--primary) 22%, #fff)",
            }}
          />
        ))}
      </div>
    );
  if (kind === "pipeline")
    // Data flowing through steps: the data engineering stage.
    return (
      <div className={cn(base, "flex w-32 items-center")}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <span
              className="size-8 shrink-0 rounded-lg shadow-[inset_0_1px_2px_rgb(255_255_255/0.6)]"
              style={{
                background: i === 2 ? "var(--highlight)" : `color-mix(in srgb, var(--primary) ${50 + i * 30}%, #fff)`,
              }}
            />
            {i < 2 && <span className="h-1 flex-1 bg-muted-foreground/40" />}
          </div>
        ))}
      </div>
    );
  if (kind === "api")
    // A JSON response: the FastAPI stage.
    return (
      <div className={cn(base, "grid w-28 gap-1.5 rounded-xl bg-card p-2.5 font-mono text-[0.7rem] font-bold")}>
        <span style={{ color: "var(--primary)" }}>{"{"}</span>
        <span className="ml-3 h-2 w-14 rounded-sm" style={{ background: "var(--primary)" }} />
        <span className="ml-3 h-2 w-10 rounded-sm" style={{ background: "var(--highlight)" }} />
        <span style={{ color: "var(--primary)" }}>{"}"}</span>
      </div>
    );
  if (kind === "branch")
    // A commit graph with a feature branch merged back: the Git & GitHub stage.
    return (
      <svg viewBox="0 0 120 80" className={cn(base, "w-32")} aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-muted-foreground/40">
          <line x1="12" y1="56" x2="108" y2="56" />
          <path d="M36 56 C36 28 48 24 60 24 L72 24 C84 24 84 52 84 56" />
        </g>
        <circle cx="12" cy="56" r="8" fill="color-mix(in srgb, var(--primary) 40%, #fff)" />
        <circle cx="36" cy="56" r="8" fill="color-mix(in srgb, var(--primary) 70%, #fff)" />
        <circle cx="60" cy="24" r="8" fill="var(--highlight)" />
        <circle cx="84" cy="56" r="8" fill="var(--primary)" />
        <circle cx="108" cy="56" r="8" fill="var(--primary)" />
      </svg>
    );
  if (kind === "container")
    // Stacked containers: the Docker stage.
    return (
      <div className={cn(base, "grid w-28 gap-1.5")}>
        {[
          ["var(--highlight)", "var(--primary)"],
          ["color-mix(in srgb, var(--primary) 70%, #fff)", "color-mix(in srgb, var(--primary) 40%, #fff)"],
          ["var(--primary)", "color-mix(in srgb, var(--primary) 55%, #fff)"],
        ].map(([a, b], i) => (
          <div key={i} className="flex gap-1.5" style={{ marginLeft: i === 0 ? "28%" : 0 }}>
            <span
              className="h-6 flex-1 rounded-md shadow-[inset_0_1px_2px_rgb(255_255_255/0.6)]"
              style={{ background: a }}
            />
            {i > 0 && (
              <span
                className="h-6 flex-1 rounded-md shadow-[inset_0_1px_2px_rgb(255_255_255/0.6)]"
                style={{ background: b }}
              />
            )}
          </div>
        ))}
      </div>
    );
  if (kind === "tree")
    // A binary tree: the data structures & algorithms stage.
    return (
      <svg viewBox="0 0 112 88" className={cn(base, "w-28")} aria-hidden>
        <g stroke="currentColor" strokeWidth="2.5" className="text-muted-foreground/40">
          <line x1="56" y1="14" x2="28" y2="44" />
          <line x1="56" y1="14" x2="84" y2="44" />
          <line x1="28" y1="44" x2="14" y2="74" />
          <line x1="28" y1="44" x2="42" y2="74" />
          <line x1="84" y1="44" x2="98" y2="74" />
        </g>
        <circle cx="56" cy="14" r="11" fill="var(--primary)" />
        <circle cx="28" cy="44" r="10" fill="color-mix(in srgb, var(--primary) 70%, #fff)" />
        <circle cx="84" cy="44" r="10" fill="color-mix(in srgb, var(--primary) 70%, #fff)" />
        <circle cx="14" cy="74" r="9" fill="color-mix(in srgb, var(--primary) 40%, #fff)" />
        <circle cx="42" cy="74" r="9" fill="var(--highlight)" />
        <circle cx="98" cy="74" r="9" fill="color-mix(in srgb, var(--primary) 40%, #fff)" />
      </svg>
    );
  return (
    <div
      className={cn(base, "h-24 w-28")}
      style={{
        clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        background:
          "linear-gradient(120deg, color-mix(in srgb, var(--primary) 30%, #fff), var(--primary) 55%, var(--highlight))",
      }}
    />
  );
}

const statusClass: Record<StageStatus, string> = {
  free: "bg-highlight text-highlight-foreground",
  paid: "border text-muted-foreground",
  soon: "border border-dashed text-muted-foreground",
};

type StageItem = { title: string; summary: string; meta: string };

export function Stages() {
  const t = useTranslations("Stages");
  const items = (t.raw("items") as StageItem[]).map((s, i) => ({ ...s, i, v: stageVisuals[i]! }));
  const open = items.filter((s) => s.v.status !== "soon");
  const soon = items.filter((s) => s.v.status === "soon");
  // Flex rows instead of a grid, so a part-filled last row is centered rather than leaving a hole.
  const row = "mt-12 flex flex-wrap items-start justify-center gap-4";
  return (
    <section id="kurikulum" className="scroll-mt-20 py-16">
      <Container>
        <SectionTitle tag={t("tag")} label={t("label")} title={t("title")}>
          {t("body")}
        </SectionTitle>
        <div className={row}>
          {open.map((s, n) => (
            <StageCard
              key={s.title}
              {...s}
              step={n}
              t={t}
              className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
            />
          ))}
        </div>
        {soon.length > 0 && (
          <>
            <h3 className="mt-14 text-center text-[0.72rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              {t("status.soon")}
            </h3>
            {/* Rows of three: the six upcoming stages fill two rows. */}
            <div className={cn(row, "mt-5")}>
              {soon.map((s, n) => (
                <StageCard
                  key={s.title}
                  {...s}
                  step={n}
                  t={t}
                  className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
                />
              ))}
            </div>
          </>
        )}
      </Container>
    </section>
  );
}

function StageCard({
  title,
  summary,
  meta,
  i,
  step,
  v,
  t,
  className,
}: StageItem & {
  i: number;
  /** Position in its own group, for the reveal stagger. */
  step: number;
  v: (typeof stageVisuals)[number];
  t: ReturnType<typeof useTranslations<"Stages">>;
  className: string;
}) {
  const s = { title, summary, meta };
  const soon = v.status === "soon";
  return (
    <article
      className={cn(
        className,
        "motion-reveal grid gap-4 rounded-[20px] border p-5",
        soon
          ? "border-dashed"
          : "bg-card transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-28px_rgb(10_31_28/0.45)]",
      )}
      style={order(step)}
    >
      <div className="grid gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.7rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {t("stage", { number: i + 1 })}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap",
              statusClass[v.status],
            )}
          >
            {t(`status.${v.status}`)}
          </span>
        </div>
        <h3 className="text-[1.15rem] font-semibold tracking-tight">{s.title}</h3>
        <p className="text-[0.85rem] leading-relaxed text-muted-foreground">{s.summary}</p>
      </div>
      <div
        className={cn(
          "grid aspect-[4/3] place-items-center rounded-2xl bg-muted bg-[radial-gradient(circle_at_50%_35%,var(--card),var(--muted))]",
          soon && "opacity-70 grayscale-[35%]",
        )}
      >
        <div className="motion-float" style={order(i)}>
          <Shape kind={v.shape} />
        </div>
      </div>
      <p className="text-[0.82rem] text-muted-foreground tabular-nums">{s.meta}</p>
    </article>
  );
}

/* ---------------------------------------------------------------- showcase (in place of a testimonial) */

export function Showcase() {
  const t = useTranslations("Showcase");
  return (
    <section className="py-16">
      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.6fr)]">
        <div className="motion-reveal overflow-hidden rounded-[20px] bg-ink p-5 font-mono text-[0.78rem] leading-relaxed text-ink-foreground shadow-[0_30px_60px_-30px_rgb(10_31_28/0.6)]">
          <p className="mb-3 flex items-center gap-2 font-sans text-[0.72rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
            <span className="size-2 rounded-full bg-ink-accent" /> {t("terminalLabel")}
          </p>
          <pre className="whitespace-pre-wrap">{(t.raw("terminal") as string[]).join("\n")}</pre>
        </div>
        <div className="grid gap-5">
          <Chip tag={t("tag")}>{t("label")}</Chip>
          <p className="text-[clamp(1.3rem,2.2vw,1.65rem)] leading-snug font-semibold tracking-[-0.02em]">
            {t("statement")}
          </p>
          <p className="text-[0.9rem] text-muted-foreground">{t("projects")}</p>
        </div>
        <dl className="grid grid-cols-3 gap-6 lg:grid-cols-1">
          {(t.raw("stats") as { value: string; label: string }[]).map((s, i) => (
            <div key={s.label} className="motion-reveal" style={order(i + 1)}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-tight tabular-nums">{s.value}</dd>
              <dd className="text-[0.85rem] text-muted-foreground">{s.label}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- pricing */

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <Check className="mt-1 size-4 shrink-0 text-highlight-text" aria-hidden />
      <span>{children}</span>
    </li>
  );
}

export function Pricing() {
  const t = useTranslations("Pricing");
  const locale = useLocale();
  return (
    <section id="harga" className="scroll-mt-20 py-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle tag={t("tag")} label={t("label")} title={t("title")}>
            {t("body")}
          </SectionTitle>
          <p className="rounded-full border bg-card px-4 py-2 text-[0.8rem] text-muted-foreground">{t("methods")}</p>
        </div>
        <div className="mt-12 grid max-w-[860px] items-start gap-5 md:grid-cols-2">
          <div className="motion-reveal grid gap-6 rounded-[22px] border bg-card p-7 md:mt-8">
            <div>
              <h3 className="font-semibold">{t("free.name")}</h3>
              <p className="mt-3 flex items-baseline gap-1.5">
                <b className="text-[2.6rem] leading-none font-semibold tracking-tight">{t("free.price")}</b>
                <span className="text-sm text-muted-foreground">{t("free.period")}</span>
              </p>
              <p className="mt-3 text-[0.9rem] text-muted-foreground">{t("free.body")}</p>
            </div>
            <ul className="grid gap-2.5 border-t pt-5 text-[0.92rem]">
              {(t.raw("free.features") as string[]).map((f) => (
                <CheckItem key={f}>{f}</CheckItem>
              ))}
            </ul>
            {!landingOnly && <OutlinePill href="/sign-up">{t("free.cta")}</OutlinePill>}
          </div>

          <div className="motion-reveal overflow-hidden rounded-[22px] border-2 border-highlight [--i:1]">
            <p className="bg-highlight py-1.5 text-center text-[0.75rem] font-semibold text-highlight-foreground">
              {t("pass.badge")}
            </p>
            <div className="grid gap-6 bg-card p-7">
              <div>
                <h3 className="font-semibold text-highlight-text">{t("pass.name")}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <b className="text-[2.6rem] leading-none font-semibold tracking-tight tabular-nums">
                    <Suspense
                      fallback={<span className="inline-block h-[0.8em] w-[4.5em] animate-pulse rounded-lg bg-muted" />}
                    >
                      <PassPrice locale={locale} fallback={t("pass.priceFallback")} />
                    </Suspense>
                  </b>
                  <span className="text-sm text-muted-foreground">{t("pass.period")}</span>
                </p>
                <p className="mt-3 text-[0.9rem] text-muted-foreground">{t("pass.body")}</p>
              </div>
              <ul className="grid gap-2.5 border-t pt-5 text-[0.92rem]">
                {(t.raw("pass.features") as string[]).map((f) => (
                  <CheckItem key={f}>{f}</CheckItem>
                ))}
              </ul>
              {!landingOnly && <PillLink href="/billing">{t("pass.cta")}</PillLink>}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- faq */

export function Faq() {
  const t = useTranslations("Faq");
  return (
    <section id="faq" className="scroll-mt-20 py-16">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <SectionTitle tag={t("tag")} label={t("label")} title={t("title")} />
        <div className="border-t">
          {(t.raw("items") as { q: string; a: string }[]).map((f, i) => (
            <details key={f.q} open={i === 0} style={order(i)} className="motion-reveal group border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1rem] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full border text-[1rem] leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[64ch] pb-5 leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- final cta */

export function FinalCta() {
  const t = useTranslations("Cta");
  return (
    <section className="py-16">
      <Container>
        {/* Fixed colors: this panel looks the same in light and dark mode. */}
        <div className="motion-reveal grid overflow-hidden rounded-[28px] lg:grid-cols-2">
          <div className="grid content-center gap-6 bg-ink p-8 text-white sm:p-12">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 py-0.5 pr-3 pl-0.5 text-[0.68rem] font-semibold tracking-[0.06em] uppercase">
              <span className="rounded-full bg-ink-accent px-2 py-0.5 text-ink">{t("tag")}</span>
              <span className="text-white/70">{t("label")}</span>
            </span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
              {t("title")}
            </h2>
            <p className="text-white/70">{t("body")}</p>
            <div className="flex flex-wrap gap-3">
              {!landingOnly && (
                <PillLink href="/sign-up" tone="light">
                  {t("primary")}
                </PillLink>
              )}
              <a
                href="#kurikulum"
                className="inline-flex h-12 items-center rounded-full border border-white/30 px-5 text-[0.95rem] font-semibold hover:border-white/60"
              >
                {t("secondary")}
              </a>
            </div>
          </div>

          <div
            className="relative grid min-h-[340px] content-center justify-items-center gap-4 p-8"
            style={{ background: "var(--gradient-vivid)" }}
          >
            <div className="motion-float max-w-[320px] rounded-2xl bg-ink p-4 text-[0.9rem] text-white shadow-xl">
              <p className="flex items-center gap-2 font-mono text-[0.75rem] text-ink-muted">
                <Play className="size-3" aria-hidden /> {t("ran")}
              </p>
              <p className="mt-1.5 font-mono">Total Rp 59,500</p>
            </div>
            <div className="motion-float max-w-[320px] translate-x-6 rounded-2xl bg-white p-4 text-[0.9rem] text-[#0f172a] shadow-xl [--i:1]">
              <p className="flex items-center gap-2 font-semibold">
                <Check className="size-4 text-[#15803d]" aria-hidden /> {t("quizDone")}
              </p>
              <p className="mt-1 text-[#556070]">{t("quizBody")}</p>
            </div>
            <div className="motion-float flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.82rem] text-white shadow-xl [--i:2]">
              <Flame className="size-4 text-ink-accent" aria-hidden /> {t("streak")}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- footer */

export function SiteFooter() {
  const t = useTranslations("Footer");
  const common = useTranslations("Common");
  const cols = [
    {
      title: t("learn"),
      links: [
        [t("links.curriculum"), "#kurikulum"],
        [t("links.pricing"), "#harga"],
        [t("links.faq"), "#faq"],
      ],
    },
    ...(landingOnly
      ? []
      : [
          {
            title: t("account"),
            links: [
              [t("links.signIn"), "/sign-in"],
              [t("links.signUp"), "/sign-up"],
            ],
          },
        ]),
  ];
  return (
    <footer className="pt-10 pb-12">
      <Container className="grid gap-10 border-t pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-2">
          <Logo className="h-7 w-auto" />
          <p className="text-sm text-muted-foreground">{common("tagline")}</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title} className="grid content-start gap-2.5 text-sm">
            <p className="font-semibold">{c.title}</p>
            {c.links.map(([label, href]) =>
              href.startsWith("#") ? (
                <a key={label} href={href} className="w-fit text-muted-foreground hover:text-foreground">
                  {label}
                </a>
              ) : (
                <Link key={label} href={href} className="w-fit text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              ),
            )}
          </nav>
        ))}
      </Container>
    </footer>
  );
}
