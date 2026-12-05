"use client";

import { useState } from "react";
import { DatePicker, type DatePickerLabels } from "@/components/ui/date-picker";
import { Link } from "@/i18n/navigation";

/**
 * Start and end date for a report, as a GET form: the page reads ?from=&to=. Picking a start after the end (or
 * an end before the start) moves the other date along, so the range is always in order. `reset` links back to
 * the default range and only shows when a range was chosen.
 */
export function DateRange({
  from: initialFrom,
  to: initialTo,
  max,
  chosen,
  resetHref,
  locale,
  labels,
}: {
  from: string;
  to: string;
  /** The latest pickable day (today, in Jakarta). */
  max: string;
  chosen: boolean;
  resetHref: string;
  locale: string;
  labels: { legend: string; from: string; to: string; apply: string; reset: string } & DatePickerLabels;
}) {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const range = { from, to };
  const picker = { max, locale, range, labels };

  return (
    <form
      role="search"
      aria-label={labels.legend}
      className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap"
    >
      <div className="grid min-w-0 gap-1">
        <span className="text-[0.8rem] text-muted-foreground">{labels.from}</span>
        <DatePicker
          {...picker}
          name="from"
          label={labels.from}
          value={from}
          onChange={(d) => {
            setFrom(d);
            if (d > to) setTo(d);
          }}
        />
      </div>
      <div className="grid min-w-0 gap-1">
        <span className="text-[0.8rem] text-muted-foreground">{labels.to}</span>
        <DatePicker
          {...picker}
          name="to"
          label={labels.to}
          value={to}
          onChange={(d) => {
            setTo(d);
            if (d < from) setFrom(d);
          }}
        />
      </div>
      <button
        type="submit"
        className={`h-10 rounded-full bg-primary px-4 text-[0.85rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50 ${chosen ? "" : "col-span-2"}`}
      >
        {labels.apply}
      </button>
      {chosen && (
        <Link
          href={resetHref}
          className="inline-flex h-10 items-center justify-center rounded-full px-3 text-[0.85rem] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/50"
        >
          {labels.reset}
        </Link>
      )}
    </form>
  );
}
