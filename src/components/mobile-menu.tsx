"use client";

import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Wrap a menu button with this (asChild) so it closes the menu before it acts, e.g. before a confirm dialog. */
export const MenuClose = Dialog.Close;

const round =
  "grid size-10 shrink-0 place-items-center rounded-full border bg-card outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50";

/**
 * Phones: one button in the header opens a panel with what doesn't fit in the bar (page links, language, theme,
 * the secondary account action). Hide it at the breakpoint where the bar shows those itself, via className.
 */
export function MobileMenu({
  labels,
  className,
  children,
}: {
  labels: { open: string; close: string; title: string };
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label={labels.open} className={cn(round, className)}>
        <Menu className="size-5" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          // A link inside closes the menu: section anchors scroll the page underneath, others navigate away.
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
          className="fixed inset-x-3 top-3 z-50 grid max-h-[calc(100dvh-1.5rem)] gap-5 overflow-y-auto rounded-[22px] border bg-card p-4 shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2"
        >
          <div className="flex items-center justify-between pl-1">
            <Dialog.Title className="text-[0.72rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              {labels.title}
            </Dialog.Title>
            <Dialog.Close aria-label={labels.close} className={round}>
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Language and theme controls side by side, each with a visible label. */
export function MenuSettings({ items }: { items: { label: string; control: ReactNode }[] }) {
  return (
    <div className="grid gap-3 border-t pt-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-center justify-between gap-4 pl-1">
          <span className="text-[0.9rem] font-medium">{item.label}</span>
          {item.control}
        </div>
      ))}
    </div>
  );
}
