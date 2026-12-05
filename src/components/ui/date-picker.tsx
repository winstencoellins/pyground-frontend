"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover } from "radix-ui";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Dates are calendar days as "YYYY-MM-DD"; all math is in UTC so no timezone can shift a day. */
const DAY = 86_400_000;
const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const toYmd = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => toYmd(toMs(d) + n * DAY);
const addMonths = (d: string, n: number) => {
  const x = new Date(toMs(d));
  const y = x.getUTCFullYear();
  const m = x.getUTCMonth() + n;
  // Clamp the day: 31 Jan + 1 month is 28/29 Feb, not 3 Mar.
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return toYmd(Date.UTC(y, m, Math.min(x.getUTCDate(), last)));
};
const monthStart = (d: string) => `${d.slice(0, 7)}-01`;
/** Monday = 0 … Sunday = 6. */
const weekday = (d: string) => (new Date(toMs(d)).getUTCDay() + 6) % 7;

export type DatePickerLabels = { prevMonth: string; nextMonth: string };

/**
 * A date field with a calendar popover. Works inside a plain GET form: the value travels in a hidden input
 * called `name`. Keyboard: arrows move a day or a week, Page Up/Down a month, Home/End the week's ends,
 * Enter or Space picks, Escape closes. `range` shades the days between two dates (for a start/end pair).
 */
export function DatePicker({
  name,
  label,
  value,
  onChange,
  max,
  locale,
  range,
  labels,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: string;
  locale: string;
  range?: { from: string; to: string };
  labels: DatePickerLabels;
}) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(value);
  const grid = useRef<HTMLDivElement>(null);
  const tag = locale === "id" ? "id-ID" : "en-US";
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) =>
    new Date(toMs(d)).toLocaleDateString(tag, { ...o, timeZone: "UTC" });
  const shown = monthStart(focused);
  const first = addDays(shown, -weekday(shown));
  // Always six weeks, so the popover keeps its height from month to month.
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const weekdays = days.slice(0, 7).map((d) => fmt(d, { weekday: "short" }));
  const afterMax = (d: string) => Boolean(max && d > max);
  const canNext = !max || monthStart(addMonths(shown, 1)) <= max;

  const focus = (d: string) => {
    const next = max && d > max ? max : d;
    setFocused(next);
    // After React paints the (maybe new) month, move DOM focus to the day.
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus());
  };
  const pick = (d: string) => {
    if (afterMax(d)) return;
    onChange(d);
    setOpen(false);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setFocused(value);
      }}
    >
      <input type="hidden" name={name} value={value} />
      <Popover.Trigger
        aria-label={`${label}: ${fmt(value, { day: "numeric", month: "long", year: "numeric" })}`}
        className="flex h-10 w-full items-center justify-between gap-2 rounded-full border bg-card px-3.5 text-left text-[0.85rem] text-foreground tabular-nums outline-none hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:border-ring sm:w-[10.5rem]"
      >
        <span className="truncate">{fmt(value, { day: "numeric", month: "short", year: "numeric" })}</span>
        <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            focus(value);
          }}
          aria-label={label}
          className="z-50 grid w-[18.5rem] gap-3 rounded-[22px] border bg-card p-3 text-foreground shadow-lg outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={labels.prevMonth}
              onClick={() => setFocused(addMonths(focused, -1))}
              className="grid size-9 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <p aria-live="polite" className="text-[0.9rem] font-semibold capitalize">
              {fmt(shown, { month: "long", year: "numeric" })}
            </p>
            <button
              type="button"
              aria-label={labels.nextMonth}
              disabled={!canNext}
              onClick={() => setFocused(addMonths(focused, 1))}
              className="grid size-9 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          <div ref={grid} className="grid grid-cols-7 gap-y-0.5 text-center">
            {weekdays.map((w) => (
              <span key={w} aria-hidden className="pb-1 text-[0.72rem] font-semibold text-muted-foreground">
                {w}
              </span>
            ))}
            {days.map((d) => {
              const outside = d.slice(0, 7) !== shown.slice(0, 7);
              const selected = d === value;
              const ends = range && (d === range.from || d === range.to);
              const between = range && d > range.from && d < range.to;
              const disabled = afterMax(d);
              return (
                <span
                  key={d}
                  className={cn(
                    "py-0.5",
                    between && "bg-primary/10",
                    range && d === range.from && range.from < range.to && "rounded-l-full bg-primary/10",
                    range && d === range.to && range.from < range.to && "rounded-r-full bg-primary/10",
                  )}
                >
                  <button
                    type="button"
                    data-day={d}
                    tabIndex={d === focused ? 0 : -1}
                    disabled={disabled}
                    aria-pressed={selected}
                    aria-label={fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    onClick={() => pick(d)}
                    onKeyDown={(e) => {
                      const to = {
                        ArrowLeft: addDays(d, -1),
                        ArrowRight: addDays(d, 1),
                        ArrowUp: addDays(d, -7),
                        ArrowDown: addDays(d, 7),
                        PageUp: addMonths(d, -1),
                        PageDown: addMonths(d, 1),
                        Home: addDays(d, -weekday(d)),
                        End: addDays(d, 6 - weekday(d)),
                      }[e.key];
                      if (!to) return;
                      e.preventDefault();
                      focus(to);
                    }}
                    className={cn(
                      "mx-auto grid size-9 place-items-center rounded-full text-[0.85rem] tabular-nums outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-30",
                      selected || ends ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted",
                      outside && !selected && !ends && "text-muted-foreground/70",
                      max && d === max && !selected && !ends && "font-semibold underline underline-offset-4",
                    )}
                  >
                    {Number(d.slice(8))}
                  </button>
                </span>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
