"use client";

import { useEffect, useState } from "react";
import { usesTailwind } from "./grade";

/** tailwindCss for a page in the browser. The compiler and its CSS (~300 KB) load only once a page uses Tailwind. */
export async function pageTailwind(html: string): Promise<string> {
  if (!usesTailwind(html)) return "";
  const [{ tailwindCss }, { default: base }] = await Promise.all([
    import("./tailwind-core"),
    import("./tailwind-base"),
  ]);
  return tailwindCss(html, base);
}

/** The Tailwind CSS for `html`; the previous result until the new one is ready. */
export function useTailwind(html: string): string {
  const [css, setCss] = useState("");
  useEffect(() => {
    let live = true;
    void pageTailwind(html).then((out) => live && setCss(out));
    return () => {
      live = false;
    };
  }, [html]);
  return css;
}
