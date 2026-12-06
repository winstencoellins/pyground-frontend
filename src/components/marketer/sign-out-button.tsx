"use client";

import { LogOut } from "lucide-react";
import { MenuClose } from "@/components/mobile-menu";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { signOut } from "@/lib/auth-client";

/** Outline sign-out pill; marketers land back on their own sign-in page. inMenu: the phone menu's full-width row. */
export function SignOutButton({
  label,
  question,
  inMenu = false,
}: {
  label: string;
  question: string;
  inMenu?: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const onClick = async () => {
    if (!(await confirm({ message: question, action: label }))) return;
    await signOut();
    router.replace("/marketer/sign-in");
    router.refresh();
  };
  if (inMenu) {
    return (
      // Closes the menu first, so the confirm dialog isn't stacked on top of it.
      <MenuClose asChild>
        <button
          type="button"
          onClick={onClick}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border text-[0.92rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
        >
          <LogOut className="size-4" aria-hidden />
          {label}
        </button>
      </MenuClose>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
    >
      <LogOut className="size-4" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
