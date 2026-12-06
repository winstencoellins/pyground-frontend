"use client";

import { LogOut } from "lucide-react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { signOut } from "@/lib/auth-client";

/** Outline sign-out pill; marketers land back on their own sign-in page. */
export function SignOutButton({ label, question }: { label: string; question: string }) {
  const router = useRouter();
  const confirm = useConfirm();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        if (!(await confirm({ message: question, action: label }))) return;
        await signOut();
        router.replace("/marketer/sign-in");
        router.refresh();
      }}
      className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
    >
      <LogOut className="size-4" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
