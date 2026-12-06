"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

/** One toast stack for the whole app, top center. Messages are fired by FormMessage (components/auth/fields). */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      position="top-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border !bg-card !text-foreground !text-[0.9rem] !shadow-lg",
          error: "!border-destructive/30 [&_[data-icon]]:text-destructive",
          success: "[&_[data-icon]]:text-success",
        },
      }}
    />
  );
}
