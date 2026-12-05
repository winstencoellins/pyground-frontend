"use client";

import { useState } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";

const field =
  "h-10 min-w-0 flex-1 rounded-[16.8px] border bg-card px-3.5 text-[16px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[0.9rem]";
const button =
  "h-10 shrink-0 rounded-full border bg-card px-4 text-[0.85rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

/** Mark a fraud flag reviewed (with a note), and void the commission behind it when there is one to void. */
export function FlagActions({
  flagKey,
  commissionId,
  labels,
}: {
  flagKey: string;
  commissionId: string | null;
  labels: { note: string; review: string; void: string; voidConfirm: string; failed: string };
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function run(action: () => Promise<{ error: unknown }>) {
    setBusy(true);
    setFailed(false);
    const { error } = await action().catch(() => ({ error: true }));
    setBusy(false);
    if (error) return setFailed(true);
    setNote("");
    router.refresh();
  }

  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void run(() => api.api.admin.program.flags.review.post({ key: flagKey, note: note.trim() }));
      }}
    >
      <div className="flex flex-wrap gap-2">
        <input
          aria-label={labels.note}
          placeholder={labels.note}
          required
          minLength={3}
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={field}
        />
        <button type="submit" disabled={busy || note.trim().length < 3} className={button}>
          {labels.review}
        </button>
        {commissionId && (
          <button
            type="button"
            disabled={busy || note.trim().length < 3}
            onClick={async () => {
              if (!(await confirm({ message: labels.voidConfirm, action: labels.void, destructive: true }))) return;
              void run(async () => {
                const res = await api.api.admin.commissions({ id: commissionId }).void.post({ reason: note.trim() });
                if (res.error) return res;
                return api.api.admin.program.flags.review.post({ key: flagKey, note: note.trim() });
              });
            }}
            className={`${button} border-destructive/40 text-destructive hover:bg-destructive/10`}
          >
            {labels.void}
          </button>
        )}
      </div>
      <p aria-live="polite" className="text-[0.85rem] text-destructive empty:sr-only">
        {failed ? labels.failed : ""}
      </p>
    </form>
  );
}
