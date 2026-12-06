"use client";

import {
  Activity,
  ArrowLeft,
  BookOpenCheck,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  ReceiptText,
  Tag,
  Users,
  X,
} from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const ICONS = {
  overview: LayoutDashboard,
  orders: ReceiptText,
  pricing: Tag,
  marketers: Megaphone,
  program: Activity,
  users: Users,
  lessons: BookOpenCheck,
};
export type AdminSection = keyof typeof ICONS;

export type NavGroup = { label: string | null; items: { key: AdminSection; label: string }[] };
/** Per section: how many things wait there, and how a screen reader says it ("2 pembayaran menunggu"). */
export type NavCounts = Partial<Record<AdminSection, { count: number; label: string }>>;
type Labels = {
  brand: string;
  nav: string;
  menu: string;
  close: string;
  backToApp: string;
  signOut: string;
  signOutConfirm: string;
};

const hrefOf = (key: AdminSection) => (key === "overview" ? "/admin" : `/admin/${key}`);
const isCurrent = (key: AdminSection, pathname: string) =>
  key === "overview" ? pathname === "/admin" : pathname.startsWith(hrefOf(key));

/**
 * The admin workspace's frame: a band-coloured sidebar on laptops, a band top bar with a menu sheet on phones.
 * `controls` (language, theme) come from the server so their own data loading stays theirs.
 */
export function AdminSidebar(props: Omit<React.ComponentProps<typeof SidebarFrame>, "pathname">) {
  return <SidebarFrame {...props} pathname={usePathname()} />;
}

/**
 * The frame itself. `pathname: null` (no item marked current) is for the static placeholder: on pages with a
 * dynamic segment ([id]) the URL is only known per request, so the prerendered shell can't read it.
 */
export function SidebarFrame({
  groups,
  counts,
  user,
  labels,
  controls,
  pathname,
}: {
  groups: NavGroup[];
  counts: NavCounts;
  user: string | null;
  labels: Labels;
  controls: React.ReactNode;
  pathname: string | null;
}) {
  const [open, setOpen] = useState(false);
  const waiting = Object.values(counts).reduce((n, c) => n + (c?.count ?? 0), 0);

  const body = (onNavigate?: () => void) => (
    <>
      <nav aria-label={labels.nav} className="grid content-start gap-5">
        {groups.map((g, gi) => (
          <div key={g.label ?? gi} className="grid gap-1">
            {g.label && <p className="px-3 pb-1 text-[0.75rem] font-semibold text-band-muted">{g.label}</p>}
            <ul className="grid gap-0.5">
              {g.items.map(({ key, label }) => {
                const Icon = ICONS[key];
                const here = pathname !== null && isCurrent(key, pathname);
                const c = counts[key];
                return (
                  <li key={key}>
                    <Link
                      href={hrefOf(key)}
                      onClick={onNavigate}
                      aria-current={here ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-full px-3 text-[0.9rem] font-medium outline-none focus-visible:ring-4 focus-visible:ring-highlight/40",
                        here
                          ? "bg-highlight text-highlight-foreground"
                          : "text-band-foreground/85 hover:bg-band-foreground/10 hover:text-band-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                      {c && c.count > 0 && (
                        <span
                          className={cn(
                            "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.72rem] font-semibold tabular-nums",
                            here ? "bg-band text-band-foreground" : "bg-highlight text-highlight-foreground",
                          )}
                        >
                          <span aria-hidden>{c.count}</span>
                          <span className="sr-only">{c.label}</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto grid gap-3 border-t border-band-foreground/12 pt-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex h-10 items-center gap-3 rounded-full px-3 text-[0.9rem] font-medium text-band-foreground/85 outline-none hover:bg-band-foreground/10 hover:text-band-foreground focus-visible:ring-4 focus-visible:ring-highlight/40"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {labels.backToApp}
        </Link>
        {/* The controls are light pills: give them the page's own text colour, not the band's. */}
        <div className="flex items-center gap-2 px-1 text-foreground">{controls}</div>
        <div className="flex items-center gap-3 px-1">
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-full bg-band-foreground/12 text-[0.85rem] font-semibold"
          >
            {(user ?? "?").trim().charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-[0.88rem] font-medium">{user}</span>
          <SignOut label={labels.signOut} question={labels.signOutConfirm} />
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto bg-band px-3 py-5 text-band-foreground lg:flex">
        <Brand label={labels.brand} />
        {body()}
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-band px-4 text-band-foreground lg:hidden">
        <Brand label={labels.brand} />
        <span className="flex-1" />
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger
            className="relative grid size-10 place-items-center rounded-full outline-none hover:bg-band-foreground/10 focus-visible:ring-4 focus-visible:ring-highlight/40"
            aria-label={labels.menu}
          >
            <Menu className="size-5" aria-hidden />
            {waiting > 0 && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-highlight ring-2 ring-band"
              />
            )}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-6 overflow-y-auto bg-band px-3 py-4 text-band-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
            >
              <div className="flex items-center justify-between">
                <Brand label={labels.brand} />
                <Dialog.Close
                  className="grid size-10 place-items-center rounded-full outline-none hover:bg-band-foreground/10 focus-visible:ring-4 focus-visible:ring-highlight/40"
                  aria-label={labels.close}
                >
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>
              <Dialog.Title className="sr-only">{labels.nav}</Dialog.Title>
              {body(() => setOpen(false))}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>
    </>
  );
}

function Brand({ label }: { label: string }) {
  return (
    <Link
      href="/admin"
      className="flex items-center gap-2.5 rounded-full px-1 text-[1rem] font-semibold tracking-tight outline-none focus-visible:ring-4 focus-visible:ring-highlight/40"
    >
      <Logo className="h-6 w-auto" />
      {label}
    </Link>
  );
}

function SignOut({ label, question }: { label: string; question: string }) {
  const router = useRouter();
  const confirm = useConfirm();
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        if (!(await confirm({ message: question, action: label }))) return;
        await signOut();
        router.replace("/sign-in");
        router.refresh();
      }}
      className="grid size-9 shrink-0 place-items-center rounded-full text-band-foreground/85 outline-none hover:bg-band-foreground/10 hover:text-band-foreground focus-visible:ring-4 focus-visible:ring-highlight/40"
    >
      <LogOut className="size-4" aria-hidden />
    </button>
  );
}
