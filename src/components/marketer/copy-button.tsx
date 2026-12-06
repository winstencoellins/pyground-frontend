"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { FormMessage } from "@/components/auth/fields";

/** Copies `text`; success shows on the button, a failure as a toast. */
export function CopyButton({
  text,
  label,
  labels,
  className,
}: {
  text: string;
  label: string;
  labels: { copied: string; failed: string };
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    const ok = await navigator.clipboard?.writeText(text).then(
      () => true,
      () => false,
    );
    setState(ok ? "copied" : "failed");
    setTimeout(() => setState("idle"), 2500);
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={copy}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full px-5 text-[0.92rem] font-semibold outline-none focus-visible:ring-4",
          className,
        )}
      >
        {state === "copied" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {state === "copied" ? labels.copied : label}
      </button>
      {state === "failed" && <FormMessage tone="error">{labels.failed}</FormMessage>}
    </span>
  );
}
