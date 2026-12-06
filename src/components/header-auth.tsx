"use client";

import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { MenuClose } from "@/components/mobile-menu";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Labels = {
  signIn: string;
  start: string;
  signOut: string;
  signOutConfirm: string;
  dashboard: string;
  profile?: string;
};

/** Asks first, then signs out and goes home. */
function useSignOut(labels: Labels) {
  const router = useRouter();
  const confirm = useConfirm();
  return async () => {
    if (!(await confirm({ message: labels.signOutConfirm, action: labels.signOut }))) return;
    await signOut();
    router.replace("/");
    router.refresh();
  };
}

/**
 * Header buttons: sign in / start free when signed out, name + sign out when signed in.
 * inApp: inside the signed-in area, so no Dashboard shortcut. secondaryClassName: hides "Sign in" / "Sign out"
 * where the phone menu (MenuAuth) offers them instead, e.g. "max-lg:hidden".
 */
export function HeaderAuth({
  labels,
  inApp = false,
  secondaryClassName,
}: {
  labels: Labels;
  inApp?: boolean;
  secondaryClassName?: string;
}) {
  const { data: session, isPending } = useSession();
  const handleSignOut = useSignOut(labels);

  if (session) {
    const { name } = session.user;
    return (
      <div className="flex items-center gap-2">
        {inApp ? (
          // Pathname needs a Suspense boundary or prerendered routes (lessons) break.
          <Suspense fallback={<ProfileLink name={name} label={labels.profile} />}>
            <CurrentProfileLink name={name} label={labels.profile} />
          </Suspense>
        ) : (
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-[0.88rem] font-semibold text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            {labels.dashboard}
          </Link>
        )}
        <button
          type="button"
          aria-label={labels.signOut}
          onClick={handleSignOut}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50",
            secondaryClassName,
          )}
        >
          <LogOut className="size-4" aria-hidden />
          <span className="hidden sm:inline">{labels.signOut}</span>
        </button>
      </div>
    );
  }

  // In the app most visitors are signed in: hold the space instead of flashing "sign in" at them.
  if (inApp && isPending) return <div aria-hidden className="h-10 w-[5.5rem] sm:w-[9.5rem]" />;

  return (
    // While the session loads, the signed-out buttons show (most visitors to the landing page are signed out).
    <div data-signed-out className="flex items-center gap-1.5 sm:gap-2" aria-busy={isPending}>
      <Link
        href="/sign-in"
        className={cn(
          "inline-flex h-10 items-center rounded-full px-2 text-[0.9rem] font-semibold whitespace-nowrap outline-none hover:text-primary-text focus-visible:ring-4 focus-visible:ring-ring/50",
          secondaryClassName,
        )}
      >
        {labels.signIn}
      </Link>
      <Link
        href="/sign-up"
        className="inline-flex h-10 items-center rounded-full bg-foreground px-3 text-[0.88rem] font-semibold whitespace-nowrap text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/50 sm:px-4"
      >
        {labels.start}
      </Link>
    </div>
  );
}

/** The phone menu's account action: whichever of "Sign in" / "Sign out" the header bar hid. */
export function MenuAuth({ labels }: { labels: Labels }) {
  const { data: session, isPending } = useSession();
  const handleSignOut = useSignOut(labels);
  if (isPending) return null;
  const row =
    "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border text-[0.92rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50";
  return session ? (
    // Closes the menu first, so the confirm dialog isn't stacked on top of it.
    <MenuClose asChild>
      <button type="button" onClick={handleSignOut} className={row}>
        <LogOut className="size-4" aria-hidden />
        {labels.signOut}
      </button>
    </MenuClose>
  ) : (
    <Link href="/sign-in" className={row}>
      {labels.signIn}
    </Link>
  );
}

function CurrentProfileLink(props: { name: string; label?: string }) {
  return <ProfileLink {...props} current={usePathname() === "/profile"} />;
}

/** Who is signed in (students share devices), and the way to the profile: the same initial as on /profile. */
function ProfileLink({ name, label = "", current = false }: { name: string; label?: string; current?: boolean }) {
  return (
    <Link
      href="/profile"
      title={name}
      aria-label={`${label} (${name})`}
      aria-current={current ? "page" : undefined}
      className={cn(
        "grid size-10 place-items-center rounded-full bg-primary text-[0.95rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50",
        current && "ring-2 ring-primary ring-offset-2 ring-offset-background",
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </Link>
  );
}
