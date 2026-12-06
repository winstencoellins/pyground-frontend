"use client";

import { ArrowRight, Landmark, Loader2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { METHOD_GROUPS, PaymentMethod } from "@/lib/payment-method";
import { cn } from "@/lib/utils";
import { FormMessage } from "@/components/auth/fields";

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

export type MethodLabels = {
  legend: string;
  groups: Record<keyof typeof METHOD_GROUPS, string>;
  /** Each group's methods in METHOD_GROUPS order: display name, logo (METHOD_LOGO) and an optional line under the name. */
  options: Record<keyof typeof METHOD_GROUPS, { id: PaymentMethod; name: string; logo: string; hint?: string }[]>;
};

const GROUP_ICON = { va: Landmark } as const;

/**
 * The checkout form: promo code, payment method, then creates the order and sends the learner to DOKU's page
 * for that one method (it returns to /payment/result). `initialCode` (from ?code=) is checked on load.
 */
export function CheckoutButton({
  label,
  labels,
  methods,
  code,
  initialCode,
  locale = "id",
}: {
  label: string;
  labels: { redirecting: string; failed: string };
  methods: MethodLabels;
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
  const [method, setMethod] = useState<PaymentMethod>("VIRTUAL_ACCOUNT_BCA");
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
      .post({ method, ...(applied && { code: applied.code }) })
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

  const muted = "text-muted-foreground";
  return (
    <div className="grid w-full gap-6">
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
                  className="h-11 min-w-0 flex-1 rounded-[16.8px] border bg-card px-3.5 font-mono text-[16px] uppercase outline-none placeholder:normal-case focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[0.92rem]"
                />
                <button
                  type="submit"
                  disabled={checking || !input.trim()}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border bg-card px-4 text-[0.9rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-60"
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
      <fieldset className="grid gap-4">
        <legend className="mb-3 text-[1.05rem] font-semibold">{methods.legend}</legend>
        {(Object.keys(methods.options) as (keyof typeof METHOD_GROUPS)[]).map((group) => {
          const Icon = GROUP_ICON[group];
          return (
            <div key={group} className="grid gap-2">
              <p className={cn("flex items-center gap-1.5 text-[0.85rem] font-semibold", muted)}>
                <Icon className="size-4" aria-hidden /> {methods.groups[group]}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {methods.options[group].map((m) => (
                  <label
                    key={m.id}
                    className={cn(
                      "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border bg-card px-4 py-2.5 text-[0.92rem] font-semibold has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-4 has-focus-visible:ring-ring/50",
                      m.hint && "sm:col-span-2", // the any-bank fallback: full width, under the banks
                    )}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={m.id}
                      checked={method === m.id}
                      onChange={() => setMethod(m.id)}
                      className="size-4 accent-primary"
                    />
                    {/* White tile in both themes: most bank logos are dark blue and vanish on the dark card. */}
                    <span className="grid h-9 w-16 shrink-0 place-items-center rounded-lg bg-white px-1.5 ring-1 ring-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVGs, nothing to optimise */}
                      <img src={m.logo} alt="" className="max-h-6 max-w-full object-contain" />
                    </span>
                    <span className="grid">
                      {m.name}
                      {m.hint && <span className={cn("text-[0.8rem] font-normal", muted)}>{m.hint}</span>}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </fieldset>
      <div className="grid justify-items-start gap-2">
        <button
          type="button"
          onClick={checkout}
          disabled={state === "going" || checking}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[0.95rem] font-semibold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-70"
        >
          {state === "going" ? labels.redirecting : label}
          {state === "going" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <ArrowRight className="size-4" aria-hidden />
          )}
        </button>
        {state === "failed" && <FormMessage tone="error">{labels.failed}</FormMessage>}
      </div>
    </div>
  );
}
