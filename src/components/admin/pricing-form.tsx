"use client";

import { useState } from "react";
import { refreshPassPrice } from "@/app/actions/pass-price";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { FormMessage } from "@/components/auth/fields";

type Rates = { passPrice: number; discountPercent: number; commissionPercent: number };
type Labels = {
  price: string;
  priceHint: string;
  discount: string;
  discountHint: string;
  commission: string;
  commissionHint: string;
  summaryTitle: string;
  listPrice: string;
  codeDiscount: string;
  buyerPays: string;
  commissionRow: string;
  afterCommission: string;
  invalid: string;
  unsaved: string;
  reset: string;
  save: string;
  saving: string;
  saved: string;
  failed: string;
  confirm: string; // {price}
  range: string; // {min} {max}
  was: string; // {value}
  noCode: string;
  noCodeNote: string;
};

// Same rounding as the API (marketing/settings.ts codePricing): the buyer never pays more.
function preview({ passPrice, discountPercent, commissionPercent }: Rates) {
  const discount = Math.floor((passPrice * discountPercent) / 100);
  const pay = passPrice - discount;
  return { discount, pay, commission: Math.floor((pay * commissionPercent) / 100) };
}

export function PricingForm({ initial, locale, labels }: { initial: Rates; locale: string; labels: Labels }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [rates, setRates] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const rupiah = (n: number) => `Rp${n.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;

  const valid =
    Number.isInteger(rates.passPrice) &&
    rates.passPrice >= 1000 &&
    rates.passPrice <= 10_000_000 &&
    Number.isInteger(rates.discountPercent) &&
    rates.discountPercent >= 0 &&
    rates.discountPercent <= 90 &&
    Number.isInteger(rates.commissionPercent) &&
    rates.commissionPercent >= 0 &&
    rates.commissionPercent <= 100;
  const changed = JSON.stringify(rates) !== JSON.stringify(initial);
  const p = preview(rates);
  const before = preview(initial);
  // The saved value beside a changed figure, so the effect of an edit shows before saving.
  const was = (now: number, then: number) =>
    now !== then && (
      <span className="block text-[0.78rem] font-normal whitespace-nowrap text-muted-foreground">
        {labels.was.replace("{value}", rupiah(then))}
      </span>
    );

  async function save() {
    if (
      rates.passPrice !== initial.passPrice &&
      !(await confirm({ message: labels.confirm.replace("{price}", rupiah(rates.passPrice)), action: labels.save }))
    )
      return;
    setState("saving");
    const { error } = await api.api.admin.pricing.put(rates).catch(() => ({ error: true }));
    if (error) return setState("failed");
    await refreshPassPrice().catch(() => {});
    setState("saved");
    router.refresh();
  }

  const input = (key: keyof Rates, label: string, hint: string, min: number, max: number, unit: "Rp" | "%") => {
    const v = rates[key];
    const bad = Number.isNaN(v) || !Number.isInteger(v) || v < min || v > max;
    const fmt = (n: number) => (unit === "Rp" ? rupiah(n) : `${n}%`);
    return (
      <label className="grid content-start gap-1.5">
        <span className="text-[0.85rem] font-semibold">{label}</span>
        <span
          className={cn(
            "flex h-11 items-center rounded-[16.8px] border bg-card text-[16px] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:text-[0.95rem]",
            bad && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
          )}
        >
          {unit === "Rp" && <span className="pl-3.5 text-muted-foreground">Rp</span>}
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={1}
            required
            aria-invalid={bad || undefined}
            aria-describedby={`${key}-hint`}
            value={Number.isNaN(v) ? "" : v}
            onChange={(e) => {
              setState("idle");
              setRates({ ...rates, [key]: e.target.valueAsNumber });
            }}
            className={cn(
              "h-full w-full min-w-0 [appearance:textfield] bg-transparent font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none",
              unit === "Rp" ? "pr-3.5 pl-1.5" : "pl-3.5",
            )}
          />
          {unit === "%" && <span className="pr-3.5 text-muted-foreground">%</span>}
        </span>
        <span id={`${key}-hint`} className={cn("text-[0.8rem]", bad ? "text-destructive" : "text-muted-foreground")}>
          {bad ? labels.range.replace("{min}", fmt(min)).replace("{max}", fmt(max)) : hint}
        </span>
      </label>
    );
  };

  const row = "flex items-baseline justify-between gap-4 py-2.5";
  return (
    <form
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="grid gap-6 rounded-[22px] border bg-card p-5 sm:p-6">
        {input("passPrice", labels.price, labels.priceHint, 1000, 10_000_000, "Rp")}
        <div className="grid gap-5 sm:grid-cols-2">
          {input("discountPercent", labels.discount, labels.discountHint, 0, 90, "%")}
          {input("commissionPercent", labels.commission, labels.commissionHint, 0, 100, "%")}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t pt-5">
          <button
            type="submit"
            disabled={!valid || !changed || state === "saving"}
            className="h-11 rounded-full bg-primary px-6 text-[0.9rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
          >
            {state === "saving" ? labels.saving : labels.save}
          </button>
          {changed && state !== "saving" && (
            <button
              type="button"
              onClick={() => {
                setRates(initial);
                setState("idle");
              }}
              className="h-11 rounded-full border bg-card px-5 text-[0.9rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              {labels.reset}
            </button>
          )}
          <span aria-live="polite" className={cn("text-[0.85rem]", "text-muted-foreground")}>
            {state === "saved" && <FormMessage tone="success">{labels.saved}</FormMessage>}
            {state === "failed" && <FormMessage tone="error">{labels.failed}</FormMessage>}
            {/* Unsaved / invalid stay inline: they describe the inputs as you type, not a result. */}
            {state === "saved" || state === "failed" ? "" : changed ? (valid ? labels.unsaved : labels.invalid) : ""}
          </span>
        </div>
      </div>

      <section
        aria-labelledby="pricing-summary"
        className="grid gap-1 rounded-[22px] border bg-card p-5 sm:p-6 lg:sticky lg:top-24"
      >
        <h2 id="pricing-summary" className="text-[1rem] font-semibold">
          {labels.summaryTitle}
        </h2>
        {valid ? (
          <dl className="grid text-[0.9rem] tabular-nums">
            <div className={row}>
              <dt className="text-muted-foreground">{labels.listPrice}</dt>
              <dd className="text-right">{rupiah(rates.passPrice)}</dd>
            </div>
            <div className={row}>
              <dt className="text-muted-foreground">
                {labels.codeDiscount} ({rates.discountPercent}%)
              </dt>
              <dd className="text-destructive">−{rupiah(p.discount)}</dd>
            </div>
            <div className={`${row} border-t`}>
              <dt className="font-semibold">{labels.buyerPays}</dt>
              <dd className="text-right text-[1.25rem] font-semibold tracking-[-0.02em]">
                {rupiah(p.pay)}
                {was(p.pay, before.pay)}
              </dd>
            </div>
            <div className={row}>
              <dt className="text-muted-foreground">
                {labels.commissionRow} ({rates.commissionPercent}%)
              </dt>
              <dd className="text-right">
                {rupiah(p.commission)}
                {was(p.commission, before.commission)}
              </dd>
            </div>
            <div className={`${row} border-t`}>
              <dt className="text-muted-foreground">{labels.afterCommission}</dt>
              <dd className="text-right font-semibold">
                {rupiah(p.pay - p.commission)}
                {was(p.pay - p.commission, before.pay - before.commission)}
              </dd>
            </div>
            <div className={`${row} mt-2 border-t pt-4`}>
              <dt className="text-muted-foreground">
                {labels.noCode}
                <span className="block text-[0.78rem]">{labels.noCodeNote}</span>
              </dt>
              <dd className="text-right font-semibold">
                {rupiah(rates.passPrice)}
                {was(rates.passPrice, initial.passPrice)}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="py-6 text-[0.85rem] text-muted-foreground">{labels.invalid}</p>
        )}
      </section>
    </form>
  );
}
