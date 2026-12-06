"use client";

import "./globals.css";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { ErrorScreen, errorPill } from "@/components/error-screen";

/**
 * Last resort: the root layout itself failed, so there are no messages, providers or theme. Both languages at once,
 * light theme, system font. Must render its own <html> and <body>.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
  useEffect(() => console.error(error), [error]);
  return (
    <html lang="id">
      <body className="flex min-h-full flex-col bg-background text-foreground antialiased">
        <title>Pyground</title>
        <ErrorScreen
          home="/"
          code="500"
          title="Terjadi kesalahan · Something went wrong"
          body="Ada masalah di sisi kami. Coba lagi sebentar lagi. · Something broke on our side. Please try again in a moment."
          actions={
            <>
              <button type="button" onClick={retry} className={errorPill.primary}>
                <RotateCcw className="size-4" aria-hidden /> Coba lagi · Try again
              </button>
              {/* A full reload on purpose: the app around this page is what broke. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className={errorPill.secondary}>
                Beranda · Home
              </a>
            </>
          }
          note={digest && <p className="font-mono text-[0.8rem] text-muted-foreground">Ref: {digest}</p>}
        />
      </body>
    </html>
  );
}
