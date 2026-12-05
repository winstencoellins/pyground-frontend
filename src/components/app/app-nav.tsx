"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; exact?: boolean; auth?: boolean };

export function AppNav({ label, items, className }: { label: string; items: Item[]; className?: string }) {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  // Signed-out visitors (public lesson pages) only get links they can open; while loading, keep them all.
  const shown = isPending || session ? items : items.filter((i) => !i.auth);
  return <NavLinks label={label} items={shown} className={className} active={pathname} />;
}

/** Plain links; `active` is the current path, or undefined when it isn't known yet (Suspense fallback). */
export function NavLinks({
  label,
  items,
  className,
  active,
}: {
  label: string;
  items: Item[];
  className?: string;
  active?: string;
}) {
  return (
    <nav aria-label={label} className={cn("flex items-center gap-1 text-[0.9rem] font-medium", className)}>
      {items.map((item) => {
        const current =
          active !== undefined && (active === item.href || (!item.exact && active.startsWith(`${item.href}/`)));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 whitespace-nowrap outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
              current
                ? "bg-primary/10 text-primary-text"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
