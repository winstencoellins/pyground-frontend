"use client";

import { useId, useState } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { FormMessage } from "@/components/auth/fields";

/** PUT /api/marketer/partners. Gold only, but someone already listed can always switch it off. */
export function PartnersSwitch({
  initial,
  gold,
  labels,
}: {
  initial: boolean;
  gold: boolean;
  labels: { label: string; hint: string; failed: string; notGold: string };
}) {
  const id = useId();
  const [on, setOn] = useState(initial);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState<"failed" | "notGold" | null>(null);
  const disabled = pending || (!gold && !on);

  async function toggle() {
    setPending(true);
    setFailed(null);
    const { error } = await api.api.marketer.partners
      .put({ show: !on })
      .catch(() => ({ error: { value: null as unknown } }));
    setPending(false);
    if (error) {
      const code = (error.value as { error?: { code?: string } } | null)?.error?.code;
      return setFailed(code === "NOT_GOLD" ? "notGold" : "failed");
    }
    setOn(!on);
  }

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-0.5">
        <label htmlFor={id} className={cn("text-[0.92rem] font-semibold", disabled && !pending && "opacity-60")}>
          {labels.label}
        </label>
        <p id={`${id}-hint`} className="text-[0.82rem] text-muted-foreground">
          {labels.hint}
        </p>
        {failed && <FormMessage tone="error">{labels[failed]}</FormMessage>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={`${id}-hint`}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-50",
          on ? "bg-primary" : "bg-muted ring-1 ring-border ring-inset",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1 left-1 size-5 rounded-full bg-card shadow-sm transition-transform motion-reduce:transition-none",
            on && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}
