"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type TickDay = {
  /** A Jakarta day, "YYYY-MM-DD". */
  date: string;
  amount: number;
  orders: number;
  referred: number;
  /** The day's line under the strip, already worded on the server ("2 pesanan · 1 lewat kode promo"). */
  note: string;
};

/**
 * The tick ledger: one column per day. A teal bar is the day's revenue, a short muted tick marks a day with no
 * sale, and a lime dot under the baseline marks a day a promo code sold. Pick a day (hover, tap, or arrow keys)
 * and the line above the strip reads it out; the table below carries the same figures for screen readers.
 */
export function TickStrip({
  days,
  locale,
  labels,
  className,
}: {
  days: TickDay[];
  locale: string;
  labels: {
    title: string;
    hint: string;
    /** Shown in place of the strip when no day in the range sold anything. */
    empty: string;
    referred: string;
    showTable: string;
    date: string;
    revenue: string;
    orders: string;
  };
  className?: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [focus, setFocus] = useState(days.length - 1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tag = locale === "id" ? "id-ID" : "en-US";
  const rupiah = (n: number) => `Rp${n.toLocaleString(tag)}`;
  const day = (d: string, long = false) =>
    new Date(`${d}T00:00:00+07:00`).toLocaleDateString(tag, {
      weekday: long ? "short" : undefined,
      day: "numeric",
      month: "short",
      ...(long && { year: "numeric" }),
      timeZone: "Asia/Jakarta",
    });
  const max = Math.max(1, ...days.map((d) => d.amount));
  const anyReferred = days.some((d) => d.referred > 0);
  const p = picked !== null ? days[picked] : null;

  if (!days.some((d) => d.amount > 0))
    return (
      <figure className={cn("grid gap-2", className)}>
        <figcaption className="text-[0.85rem] font-semibold">{labels.title}</figcaption>
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-[0.85rem] text-muted-foreground">
          {labels.empty}
        </p>
      </figure>
    );

  const move = (i: number) => {
    const n = Math.min(days.length - 1, Math.max(0, i));
    setFocus(n);
    setPicked(n);
    refs.current[n]?.focus();
  };

  return (
    <figure className={cn("grid gap-4", className)}>
      <figcaption className="grid gap-0.5">
        <span className="text-[0.85rem] font-semibold">{labels.title}</span>
        {/* Live, so a keyboard user hears each day as the arrows move. */}
        <span aria-live="polite" className="min-h-[1.35rem] text-[0.85rem] text-muted-foreground tabular-nums">
          {p ? (
            <>
              <span className="font-semibold text-foreground">{day(p.date, true)}</span> · {rupiah(p.amount)} · {p.note}
            </>
          ) : (
            labels.hint
          )}
        </span>
      </figcaption>

      <div
        role="group"
        aria-label={labels.title}
        className="flex h-32 items-stretch gap-px sm:h-40 sm:gap-[3px]"
        onMouseLeave={() => setPicked(null)}
      >
        {days.map((d, i) => (
          <button
            key={d.date}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            tabIndex={i === focus ? 0 : -1}
            aria-pressed={picked === i}
            aria-label={`${day(d.date, true)}: ${rupiah(d.amount)}, ${d.note}`}
            onMouseEnter={() => setPicked(i)}
            onFocus={() => {
              setFocus(i);
              setPicked(i);
            }}
            onClick={() => setPicked(i)}
            onKeyDown={(e) => {
              const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: days.length - 1 }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              move(to);
            }}
            className="group grid min-w-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-1.5 rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <span className="flex items-end border-b border-border">
              <span
                className={cn(
                  "w-full origin-bottom rounded-t-[3px] transition-opacity motion-safe:animate-[grow-up_200ms_ease-out]",
                  d.amount ? "bg-primary" : "bg-border",
                  picked !== null && picked !== i && "opacity-40",
                )}
                style={{ height: d.amount ? `max(3px, ${(d.amount / max) * 100}%)` : "3px" }}
              />
            </span>
            <span
              aria-hidden
              className={cn(
                "mx-auto aspect-square w-full max-w-1.5 rounded-full",
                d.referred > 0 ? "bg-highlight" : "bg-transparent",
              )}
            />
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.78rem] text-muted-foreground tabular-nums">
        <span>{days.length > 0 && `${day(days[0].date)} – ${day(days[days.length - 1].date)}`}</span>
        {anyReferred && (
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-highlight ring-1 ring-highlight-foreground/25" />
            {labels.referred}
          </span>
        )}
      </div>

      <details className="text-[0.85rem]">
        <summary className="w-max cursor-pointer rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/50">
          {labels.showTable}
        </summary>
        <div className="mt-2 max-h-72 overflow-auto rounded-xl border">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 bg-muted">
              <tr>
                <th className="px-3 py-1.5 font-semibold">{labels.date}</th>
                <th className="px-3 py-1.5 text-right font-semibold">{labels.revenue}</th>
                <th className="px-3 py-1.5 text-right font-semibold">{labels.orders}</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date} className="border-t">
                  <td className="px-3 py-1.5">{day(d.date, true)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{rupiah(d.amount)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
