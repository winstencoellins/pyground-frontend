"use client";

import { ArrowRight, Loader2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const CODE_ERRORS = ["CODE_INVALID", "CODE_EXPIRED", "CODE_OWN", "CODE_FIRST_ONLY", "CODE_ATTRIBUTED"] as const;
type CodeError = (typeof CODE_ERRORS)[number] | "RATE_LIMITED" | "UNKNOWN";
type Applied = {
  code: string;
  listPrice: number;
  discount: number;
  amount: number;
  discountPercent: number;
  /** "referral": the learner joined through a referral link; that discount is automatic and can't be removed. */
  via?: "referral" | "code";
};

export type CodeLabels = {
  label: string;
  placeholder: string;
  apply: string;
  checking: string;
  remove: string;
  /** "{code}" is replaced. */
  applied: string;
  /** "{percent}" is replaced. Shown for a referral discount; it never names who referred the learner. */
  referral: string;
  listPrice: string;
  newPrice: string;
  /** "{amount}" and "{percent}" are replaced. */
  saving: string;
  errors: Record<CodeError, string>;
};

/** The API's error code for a marketer-code failure, or null when the failure is something else. */
function codeError(error: { status: number; value: unknown } | null): CodeError | null {
  if (!error) return null;
  if (error.status === 429) return "RATE_LIMITED";
  const code = (error.value as { error?: { code?: string } } | null)?.error?.code;
  return CODE_ERRORS.find((c) => c === code) ?? null;
}

/**
 * Creates an order, then sends the learner to Midtrans' hosted Snap page (it returns to /payment/result).
 * With `code`, a "partner code?" field sits above the button; `initialCode` (from ?code=) is checked on load.
 */
export function CheckoutButton({
  label,
  labels,
  onBand = false,
  code,
  initialCode,
  locale = "id",
}: {
  label: string;
  labels: { redirecting: string; failed: string };
  /** On the dark teal band: a light pill, and the error in the band's own text colour. */
  onBand?: boolean;
  code?: CodeLabels;
  initialCode?: string;
  /** For the rupiah amounts, formatted like the billing page ("Rp49.000"). */
  locale?: string;
}) {
  const [state, setState] = useState<"idle" | "going" | "failed">("idle");
  const [input, setInput] = useState(initialCode ?? "");
  const [applied, setApplied] = useState<Applied | null>(null);
  const [error, setError] = useState<CodeError | null>(null);
  const [checking, setChecking] = useState(false);
  const inputId = useId();
  const autoChecked = useRef(false);
  const money = (n: number) => `Rp${n.toLocaleString(locale === "en" ? "en-US" : "id-ID")}`;

  async function apply(value: string) {
    if (!value.trim()) return;
    setChecking(true);
    setError(null);
    const res = await api.api.payments.code.post({ code: value.trim() }).catch(() => null);
    setChecking(false);
    if (res?.data) return setApplied(res.data);
    setApplied(null);
    setError(codeError(res?.error ?? null) ?? "UNKNOWN");
  }

  useEffect(() => {
    if (!code || autoChecked.current) return;
    autoChecked.current = true;
    void (async () => {
      // Joined through a partner's link: their discount applies by itself (and a typed code can't replace it).
      const res = await api.api.payments.offer.get().catch(() => null);
      const offer = res?.data?.offer;
      if (offer?.via === "referral") return setApplied(offer);
      // ?code= from a marketer's share link: check it once so the discounted price shows right away.
      if (initialCode) await apply(initialCode);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checkout() {
    setState("going");
    const res = await api.api.payments.checkout
      .post(applied ? { code: applied.code } : undefined)
      .catch(() => ({ data: null, error: null }));
    if (res.data) return window.location.assign(res.data.redirectUrl);
    // The code stopped working since it was applied (e.g. it rotated): say why, and stay here.
    const err = codeError(res.error);
    if (err) {
      setApplied(null);
      setError(err);
      return setState("idle");
    }
    setState("failed");
  }

  const muted = onBand ? "text-band-muted" : "text-muted-foreground";
  return (
    <div className="grid w-full justify-items-start gap-4 md:w-[20rem]">
      {code && (
        <div className="grid w-full gap-2">
          {applied ? (
            <div className="grid gap-1.5">
              <p className="text-[0.88rem] font-semibold">
                {applied.via === "referral"
                  ? code.referral.replace("{percent}", String(applied.discountPercent))
                  : code.applied.replace("{code}", applied.code)}
              </p>
              <p className="flex flex-wrap items-baseline gap-x-2.5 tabular-nums">
                <s className={cn("text-[0.92rem]", muted)} aria-label={`${code.listPrice} ${money(applied.listPrice)}`}>
                  {money(applied.listPrice)}
                </s>
                <b
                  className="text-[1.5rem] leading-none font-semibold"
                  aria-label={`${code.newPrice} ${money(applied.amount)}`}
                >
                  {money(applied.amount)}
                </b>
              </p>
              <p className={cn("text-[0.85rem]", muted)}>
                {code.saving
                  .replace("{amount}", money(applied.discount))
                  .replace("{percent}", String(applied.discountPercent))}
              </p>
              {applied.via !== "referral" && (
                <button
                  type="button"
                  onClick={() => {
                    setApplied(null);
                    setInput("");
                  }}
                  className="flex w-fit items-center gap-1 rounded-full text-[0.85rem] font-semibold underline underline-offset-4 outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
                >
                  <X className="size-3.5" aria-hidden /> {code.remove}
                </button>
              )}
            </div>
          ) : (
            <form
              className="grid gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                void apply(input);
              }}
            >
              <label htmlFor={inputId} className="text-[0.88rem] font-semibold">
                {code.label}
              </label>
              <div className="flex gap-2">
                <input
                  id={inputId}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={code.placeholder}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={40}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  className={cn(
                    "h-11 min-w-0 flex-1 rounded-[16.8px] border px-3.5 font-mono text-[16px] uppercase outline-none placeholder:normal-case focus-visible:ring-3 sm:text-[0.92rem]",
                    onBand
                      ? "border-band-foreground/30 bg-band-foreground/10 placeholder:text-band-muted focus-visible:border-band-foreground focus-visible:ring-band-foreground/40"
                      : "bg-card focus-visible:border-ring focus-visible:ring-ring/50",
                  )}
                />
                <button
                  type="submit"
                  disabled={checking || !input.trim()}
                  className={cn(
                    "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.9rem] font-semibold outline-none focus-visible:ring-4 disabled:opacity-60",
                    onBand
                      ? "border-band-foreground/40 hover:border-band-foreground focus-visible:ring-band-foreground/50"
                      : "bg-card hover:border-foreground/40 focus-visible:ring-ring/50",
                  )}
                >
                  {checking && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {code.apply}
                </button>
              </div>
            </form>
          )}
          <p id={`${inputId}-error`} aria-live="polite" className="m-0 text-[0.85rem]">
            {checking ? code.checking : error && code.errors[error]}
          </p>
        </div>
      )}
      <div className="grid justify-items-start gap-2">
        <button
          type="button"
          onClick={checkout}
          disabled={state === "going" || checking}
          className={cn(
            "inline-flex h-12 items-center gap-2 rounded-full px-6 text-[0.95rem] font-semibold outline-none focus-visible:ring-4 disabled:opacity-70",
            onBand
              ? "bg-band-foreground text-band hover:bg-band-foreground/90 focus-visible:ring-band-foreground/50"
              : "bg-primary text-primary-foreground focus-visible:ring-ring/50",
          )}
        >
          {state === "going" ? labels.redirecting : label}
          {state === "going" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <ArrowRight className="size-4" aria-hidden />
          )}
        </button>
        <p
          aria-live="polite"
          className={cn("m-0 text-[0.88rem]", onBand ? "text-band-foreground" : "text-destructive")}
        >
          {state === "failed" && labels.failed}
        </p>
      </div>
    </div>
  );
}
