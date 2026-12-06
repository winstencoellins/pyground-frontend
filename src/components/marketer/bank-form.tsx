"use client";

import { useState } from "react";
import { FormMessage, SubmitButton, TextField } from "@/components/auth/fields";
import { useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";

type Bank = { bankName: string; accountNumber: string; accountName: string; nik: string | null; npwp: string | null };
type Labels = Record<
  | "bankName"
  | "bankNameHint"
  | "accountNumber"
  | "accountName"
  | "accountNameHint"
  | "nik"
  | "npwp"
  | "taxIdsHint"
  | "invalidNik"
  | "invalidNpwp"
  | "save"
  | "saved"
  | "saveFailed",
  string
>;

/** PUT /api/marketer/bank. Limits mirror the API's body schema. */
export function BankForm({ bank, labels }: { bank: Bank | null; labels: Labels }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<"saved" | "saveFailed" | "invalidNik" | "invalidNpwp" | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setResult(null);
    const { error } = await api.api.marketer.bank
      .put({
        bankName: String(form.get("bankName")).trim(),
        accountNumber: String(form.get("accountNumber")).trim(),
        accountName: String(form.get("accountName")).trim(),
        nik: String(form.get("nik")).trim() || undefined,
        npwp: String(form.get("npwp")).trim() || undefined,
      })
      .catch(() => ({ error: { value: null as unknown } }));
    setPending(false);
    const code = (error?.value as { error?: { code?: string } } | undefined)?.error?.code;
    setResult(
      code === "INVALID_NIK" ? "invalidNik" : code === "INVALID_NPWP" ? "invalidNpwp" : error ? "saveFailed" : "saved",
    );
    if (!error) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <TextField
        label={labels.bankName}
        hint={labels.bankNameHint}
        name="bankName"
        defaultValue={bank?.bankName}
        required
        minLength={2}
        maxLength={60}
      />
      <TextField
        label={labels.accountNumber}
        name="accountNumber"
        defaultValue={bank?.accountNumber}
        inputMode="numeric"
        autoComplete="off"
        required
        minLength={5}
        maxLength={34}
        pattern="[0-9 \-]+"
        className="font-mono tabular-nums"
      />
      <TextField
        label={labels.accountName}
        hint={labels.accountNameHint}
        name="accountName"
        defaultValue={bank?.accountName}
        autoComplete="name"
        required
        minLength={2}
        maxLength={80}
      />
      <TextField
        label={labels.nik}
        name="nik"
        defaultValue={bank?.nik ?? ""}
        inputMode="numeric"
        autoComplete="off"
        maxLength={24}
        className="font-mono tabular-nums"
      />
      <TextField
        label={labels.npwp}
        hint={labels.taxIdsHint}
        name="npwp"
        defaultValue={bank?.npwp ?? ""}
        inputMode="numeric"
        autoComplete="off"
        maxLength={24}
        className="font-mono tabular-nums"
      />
      {result && <FormMessage tone={result === "saved" ? "success" : "error"}>{labels[result]}</FormMessage>}
      <div className="sm:max-w-[16rem]">
        <SubmitButton pending={pending}>{labels.save}</SubmitButton>
      </div>
    </form>
  );
}
