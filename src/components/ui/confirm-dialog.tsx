"use client";

import { AlertDialog } from "radix-ui";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Request = {
  message: string;
  /** The confirm button's label, e.g. "Revoke access". Defaults to the provider's generic label. */
  action?: string;
  /** Red confirm button, for things that stop working or can't be undone. */
  destructive?: boolean;
};

const ConfirmContext = createContext<((r: Request) => Promise<boolean>) | null>(null);

/** In-app replacement for window.confirm: `if (!(await confirm({ message }))) return;` */
export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm needs a <ConfirmProvider>");
  return confirm;
}

/** One dialog for the subtree; labels come from the server so client bundles carry no messages. */
export function ConfirmProvider({
  labels,
  children,
}: {
  labels: { confirm: string; cancel: string };
  children: ReactNode;
}) {
  const [request, setRequest] = useState<Request | null>(null);
  const [open, setOpen] = useState(false); // separate from request so the text stays during the close animation
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback((r: Request) => {
    resolver.current?.(false); // a newer request replaces one still open
    setRequest(r);
    setOpen(true);
    return new Promise<boolean>((resolve) => (resolver.current = resolve));
  }, []);

  const close = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpen(false);
  };

  const button =
    "h-10 rounded-full px-5 text-[0.85rem] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ring/50";
  return (
    <ConfirmContext value={confirm}>
      {children}
      <AlertDialog.Root open={open} onOpenChange={(open) => !open && close(false)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <AlertDialog.Content
            aria-describedby={undefined}
            className="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-6 rounded-[22px] border bg-card p-6 shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <AlertDialog.Title className="text-[0.95rem] leading-relaxed font-medium text-pretty">
              {request?.message}
            </AlertDialog.Title>
            <div className="flex flex-wrap justify-end gap-2">
              <AlertDialog.Cancel className={cn(button, "border bg-card hover:border-foreground/40")}>
                {labels.cancel}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={() => close(true)}
                className={cn(
                  button,
                  request?.destructive
                    ? "bg-destructive text-white hover:bg-destructive/90"
                    : "bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                {request?.action ?? labels.confirm}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </ConfirmContext>
  );
}
