"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthHeading } from "@/components/auth/auth-shell";
import { authErrorKey, type AuthErrorKey } from "@/components/auth/errors";
import { FormMessage, PasswordField, SubmitButton, TextField, useResetOnLeave } from "@/components/auth/fields";
import { Link, useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

/** Same Better Auth email sign-in as students, then GET /api/marketer decides whether this account may enter. */
export function MarketerSignInForm() {
  const t = useTranslations("Marketer.signIn");
  const auth = useTranslations("Auth");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AuthErrorKey | "NOT_MARKETER" | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const formRef = useResetOnLeave(() => {
    setPending(false);
    setError(null);
    setUnverified(null);
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    setPending(true);
    setError(null);
    setUnverified(null);
    const res = await authClient.signIn
      .email({ email, password: String(form.get("password")) })
      .catch(() => ({ error: { status: 0 } }));
    if (res.error) {
      // 403 = not verified yet; the API has just emailed a fresh link (sendOnSignIn).
      if (res.error.status === 403) setUnverified(email);
      else setError(authErrorKey(res.error));
      return setPending(false);
    }
    const me = await api.api.marketer.get().catch(() => null);
    if (me?.error?.status === 403) {
      // A student account: don't leave it signed in on the partner page.
      await authClient.signOut().catch(() => {});
      setError("NOT_MARKETER");
      return setPending(false);
    }
    router.replace("/marketer");
    router.refresh();
  }

  return (
    <>
      <AuthHeading title={t("title")} body={t("body")} />
      <form ref={formRef} onSubmit={onSubmit} className="grid gap-4">
        {error && (
          <FormMessage tone="error">
            {error === "NOT_MARKETER" ? t("notMarketer") : auth(`errors.${error}`)}
          </FormMessage>
        )}
        {unverified && <FormMessage tone="info">{auth("signIn.unverified", { email: unverified })}</FormMessage>}
        <TextField label={auth("fields.email")} name="email" type="email" autoComplete="email" required />
        <PasswordField
          label={auth("fields.password")}
          name="password"
          autoComplete="current-password"
          required
          showLabel={auth("fields.showPassword")}
          hideLabel={auth("fields.hidePassword")}
        />
        <Link href="/forgot-password" className="-mt-1 w-fit text-sm font-semibold text-primary-text hover:underline">
          {t("forgot")}
        </Link>
        <SubmitButton pending={pending}>{t("submit")}</SubmitButton>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/sign-in" className="font-semibold text-primary-text hover:underline">
          {t("studentSignIn")}
        </Link>
      </p>
    </>
  );
}
