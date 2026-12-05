import { ChevronLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Each admin page's heading: the section name, a quiet count or note beside it, and its controls on the right. */
export function PageHeader({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="grid gap-1">
        <h1 className="text-[1.45rem] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        {meta && <p className="max-w-[68ch] text-[0.85rem] text-muted-foreground">{meta}</p>}
      </div>
      {children}
    </header>
  );
}

/** A row of filter links (period, stage, order status): one is current, the rest are one tap away. */
export function FilterLinks({
  label,
  items,
  className,
}: {
  label: string;
  items: { href: string; label: React.ReactNode; current: boolean }[];
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("max-w-full [scrollbar-width:none] overflow-x-auto", className)}>
      <ul className="flex w-max gap-1 rounded-full border bg-card p-1">
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              scroll={false}
              aria-current={i.current ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.85rem] whitespace-nowrap outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
                i.current
                  ? "bg-primary/10 font-semibold text-primary-text"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const tones = {
  success: "bg-success/12 text-success",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-foreground",
  quiet: "bg-muted text-muted-foreground",
  teal: "bg-primary/10 text-primary-text",
};
export type Tone = keyof typeof tones;

/** A status chip: tinted pill with full-strength text (DESIGN.md: Chips). */
export function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-[0.78rem] font-semibold whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** The quiet panel shown when a list has nothing in it. */
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-[22px] border border-dashed px-5 py-10 text-center text-[0.95rem] text-muted-foreground">
      {children}
    </p>
  );
}

/** A KPI tile (DESIGN.md: Stat): label, then the figure, then an optional caption. Use inside a <dl>. */
export function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2 rounded-[18px] border bg-card px-4 py-4 sm:px-5">
      <dt className="text-[0.85rem] text-muted-foreground">{label}</dt>
      <dd className="text-[1.45rem] leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[1.9rem]">
        {value}
      </dd>
      {note && <dd className="text-[0.8rem] text-muted-foreground">{note}</dd>}
    </div>
  );
}

/** A titled card; rows inside bring their own padding and divide with a top border. */
export function Card({
  title,
  aside,
  children,
  className,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={title} className={cn("min-w-0 overflow-hidden rounded-[22px] border bg-card", className)}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 pt-4 pb-3 sm:px-5">
        <h2 className="text-[1rem] font-semibold">{title}</h2>
        {aside && <span className="text-[0.8rem] text-muted-foreground tabular-nums">{aside}</span>}
      </header>
      {children}
    </section>
  );
}

/** The way back from a detail page to its list. */
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-8 items-center gap-1 justify-self-start rounded-full pr-3 pl-1.5 text-[0.85rem] font-semibold text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/50"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

export const orderTone: Record<"PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED", Tone> = {
  PAID: "success",
  PENDING: "neutral",
  FAILED: "danger",
  EXPIRED: "quiet",
  REFUNDED: "quiet",
};
