"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";

type State = "idle" | "saving" | "saved" | "failed";
const field =
  "h-11 w-full rounded-[16.8px] border bg-card px-3.5 text-[16px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[0.95rem]";

function Status({ state, saved, error }: { state: State; saved: string; error: string }) {
  return (
    <span
      aria-live="polite"
      // Empty: out of the layout (no stray gap) but still a live region, so the message is announced.
      className={`text-[0.85rem] empty:sr-only ${state === "failed" ? "text-destructive" : "text-success"}`}
    >
      {state === "saved" ? saved : state === "failed" ? error : ""}
    </span>
  );
}

/**
 * Add a marketer by name and email. A new person gets an account and an email to create their password; an existing
 * user (e.g. a student) keeps their account. The handle and promo code are generated.
 */
export function NewMarketerForm({
  labels,
}: {
  labels: {
    title?: string;
    firstName: string;
    lastName: string;
    email: string;
    hint: string;
    add: string;
    saving: string;
    savedInvited: string; // {email}
    savedExisting: string;
    savedNotSent: string;
    errors: Record<string, string>; // by API error code, plus "default"
  };
}) {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function submit() {
    setState("saving");
    const res = await api.api.admin.marketers
      .post({ ...form, lastName: form.lastName || undefined })
      .catch(() => ({ data: null, error: { value: null } }));
    if (res.error || !res.data) {
      const code = (res.error?.value as { error?: { code?: string } } | null)?.error?.code ?? "";
      setMessage(labels.errors[code] ?? labels.errors.default!);
      return setState("failed");
    }
    const { invited, emailSent } = res.data;
    // An account whose email failed still counts as added: the admin resends from the marketer's page.
    setMessage(
      !invited
        ? labels.savedExisting
        : emailSent
          ? labels.savedInvited.replace("{email}", form.email.trim())
          : labels.savedNotSent,
    );
    setState(invited && !emailSent ? "failed" : "saved");
    setForm({ firstName: "", lastName: "", email: "" });
    router.refresh();
  }

  const input = (key: keyof typeof form, label: string, props: React.ComponentProps<"input">) => (
    <label className="grid gap-1.5">
      <span className="text-[0.85rem] font-semibold">{label}</span>
      <input
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className={field}
        {...props}
      />
    </label>
  );

  return (
    <form
      className="grid gap-4 rounded-[22px] border bg-card p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {labels.title && <h2 className="text-[1rem] font-semibold">{labels.title}</h2>}
      <div className="grid gap-3 sm:grid-cols-2">
        {input("firstName", labels.firstName, { required: true, maxLength: 40, autoComplete: "off" })}
        {input("lastName", labels.lastName, { maxLength: 40, autoComplete: "off" })}
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        {input("email", labels.email, { type: "email", required: true, maxLength: 254, autoComplete: "off" })}
        <button
          type="submit"
          disabled={state === "saving"}
          className="h-11 rounded-full bg-primary px-5 text-[0.9rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        >
          {state === "saving" ? labels.saving : labels.add}
        </button>
      </div>
      <p className="text-[0.8rem] text-muted-foreground">{labels.hint}</p>
      <span
        aria-live="polite"
        className={`text-[0.85rem] empty:sr-only ${state === "failed" ? "text-destructive" : "text-success"}`}
      >
        {state === "saved" || state === "failed" ? message : ""}
      </span>
    </form>
  );
}

/**
 * A <details> that takes `defaultOpen` once: a server refresh (e.g. after adding a marketer) doesn't collapse it,
 * so the form's result message stays visible.
 */
export function Disclosure({ defaultOpen, ...props }: React.ComponentProps<"details"> & { defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return <details {...props} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} />;
}

/** For a marketer who hasn't created a password yet: email them a fresh create-password link. */
export function ResendInvite({
  id,
  labels,
}: {
  id: string;
  labels: { note: string; resend: string; sent: string; failed: string };
}) {
  const [state, setState] = useState<State>("idle");
  async function resend() {
    setState("saving");
    const res = await api.api.admin
      .marketers({ id })
      .invite.post()
      .catch(() => ({ error: true }));
    setState(res.error ? "failed" : "saved");
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[0.85rem] text-muted-foreground">{labels.note}</span>
      <button
        type="button"
        onClick={() => void resend()}
        disabled={state === "saving"}
        className="h-9 rounded-full border bg-card px-4 text-[0.85rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
      >
        {labels.resend}
      </button>
      <Status state={state} saved={labels.sent} error={labels.failed} />
    </div>
  );
}

/** Deactivate/activate a marketer, or reset their code secret (every code they shared stops working). */
export function MarketerActions({
  id,
  active,
  labels,
}: {
  id: string;
  active: boolean;
  labels: {
    activate: string;
    deactivate: string;
    reset: string;
    resetConfirm: string;
    deactivateConfirm: string;
    failed: string;
  };
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [state, setState] = useState<State>("idle");

  async function patch(body: { active?: boolean; resetCode?: true }, ask?: { message: string; action: string }) {
    if (ask && !(await confirm({ ...ask, destructive: true }))) return;
    setState("saving");
    const { error } = await api.api.admin
      .marketers({ id })
      .patch(body)
      .catch(() => ({ error: true }));
    if (error) return setState("failed");
    setState("idle");
    router.refresh();
  }

  const button =
    "h-9 rounded-full border bg-card px-4 text-[0.85rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={state === "saving"}
        onClick={() =>
          void patch(
            { active: !active },
            active ? { message: labels.deactivateConfirm, action: labels.deactivate } : undefined,
          )
        }
        className={
          active
            ? `${button} border-destructive/40 text-destructive hover:border-destructive/40 hover:bg-destructive/10`
            : button
        }
      >
        {active ? labels.deactivate : labels.activate}
      </button>
      {active && (
        <button
          type="button"
          disabled={state === "saving"}
          onClick={() => void patch({ resetCode: true }, { message: labels.resetConfirm, action: labels.reset })}
          className={button}
        >
          {labels.reset}
        </button>
      )}
      <Status state={state} saved="" error={labels.failed} />
    </div>
  );
}

/** Today's code, with a button that copies it for pasting into a chat. */
export function CopyCode({ code, labels }: { code: string; labels: { copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex h-9 items-center gap-1 rounded-full border bg-muted/50 pr-1 pl-3.5">
      <code className="font-mono text-[0.9rem] font-semibold tracking-wide select-all [font-variant-ligatures:none]">
        {code}
      </code>
      <button
        type="button"
        onClick={() =>
          void navigator.clipboard.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          })
        }
        aria-label={copied ? labels.copied : labels.copy}
        title={copied ? labels.copied : labels.copy}
        className="grid size-7 place-items-center rounded-full text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/50"
      >
        {copied ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
    </span>
  );
}

/**
 * Record a bank transfer that pays everything owed to a marketer. Sends the amount shown, so the API refuses (409) if
 * more became payable since the page loaded, and the admin never records a payout that differs from their transfer.
 */
export function PayoutForm({
  id,
  owed,
  owedLabel,
  labels,
}: {
  id: string;
  owed: number;
  owedLabel: string; // the formatted amount, as shown above the form
  labels: {
    reference: string;
    referenceHint: string;
    submit: string;
    saving: string;
    saved: string;
    confirm: string; // {amount}
    reload: string;
    errors: Record<string, string>; // by API error code, plus "default"
  };
}) {
  const router = useRouter();
  const [reference, setReference] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [stale, setStale] = useState(false);
  const confirm = useConfirm();

  async function submit() {
    if (!(await confirm({ message: labels.confirm.replace("{amount}", owedLabel), action: labels.submit }))) return;
    setState("saving");
    const res = await api.api.admin
      .marketers({ id })
      .payouts.post({ amount: owed, reference: reference.trim() })
      .catch(() => ({ error: { value: null } }));
    if (res.error) {
      const code = (res.error.value as { error?: { code?: string } } | null)?.error?.code ?? "";
      setError(labels.errors[code] ?? labels.errors.default!);
      setStale(code === "NOTHING_PAYABLE" || code === "PAYABLE_CHANGED");
      return setState("failed");
    }
    setState("saved");
    setReference("");
    router.refresh();
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <label className="grid gap-1.5">
        <span className="text-[0.85rem] font-semibold">{labels.reference}</span>
        <input
          required
          minLength={3}
          maxLength={100}
          value={reference}
          disabled={owed <= 0}
          onChange={(e) => setReference(e.target.value)}
          className={`${field} disabled:opacity-50`}
        />
        <span className="text-[0.8rem] text-muted-foreground">{labels.referenceHint}</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={owed <= 0 || reference.trim().length < 3 || state === "saving"}
          className="h-11 rounded-full bg-primary px-5 text-[0.9rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        >
          {state === "saving" ? labels.saving : labels.submit}
        </button>
        {stale && state === "failed" && (
          <button
            type="button"
            onClick={() => {
              setState("idle");
              setStale(false);
              router.refresh();
            }}
            className="h-11 rounded-full border bg-card px-5 text-[0.9rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            {labels.reload}
          </button>
        )}
      </div>
      <Status state={state} saved={labels.saved} error={error} />
    </form>
  );
}

type Tier = "STARTER" | "SILVER" | "GOLD";

/** Pin a marketer's tier with a reason (the daily recalculation then skips them), or hand it back to automatic. */
export function TierForm({
  id,
  tier,
  pinned,
  labels,
}: {
  id: string;
  tier: Tier;
  pinned: boolean;
  labels: {
    tier: string;
    tiers: Record<Tier, string>;
    reason: string;
    reasonHint: string;
    pin: string;
    unpin: string;
    saving: string;
    saved: string;
    failed: string;
  };
}) {
  const router = useRouter();
  const [value, setValue] = useState<Tier>(tier);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<State>("idle");

  async function save(body: { tier?: Tier; tierNote: string | null }) {
    setState("saving");
    const { error } = await api.api.admin
      .marketers({ id })
      .patch(body)
      .catch(() => ({ error: true }));
    if (error) return setState("failed");
    setState("saved");
    setReason("");
    router.refresh();
  }

  const button =
    "h-11 rounded-full px-5 text-[0.9rem] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void save({ tier: value, tierNote: reason.trim() });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <label className="grid gap-1.5">
          <span className="text-[0.85rem] font-semibold">{labels.tier}</span>
          <select value={value} onChange={(e) => setValue(e.target.value as Tier)} className={field}>
            {(["STARTER", "SILVER", "GOLD"] as const).map((t) => (
              <option key={t} value={t}>
                {labels.tiers[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-[0.85rem] font-semibold">{labels.reason}</span>
          <input
            required
            maxLength={200}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={field}
          />
        </label>
      </div>
      <span className="text-[0.8rem] text-muted-foreground">{labels.reasonHint}</span>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!reason.trim() || state === "saving"}
          className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}
        >
          {state === "saving" ? labels.saving : labels.pin}
        </button>
        {pinned && (
          <button
            type="button"
            disabled={state === "saving"}
            onClick={() => void save({ tierNote: null })}
            className={`${button} border bg-card hover:border-foreground/40`}
          >
            {labels.unpin}
          </button>
        )}
        <Status state={state} saved={labels.saved} error={labels.failed} />
      </div>
    </form>
  );
}
