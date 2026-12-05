import { compile } from "tailwindcss";
import { usesTailwind } from "./grade";

// <style type="text/tailwindcss"> blocks: the page's own Tailwind CSS (@theme, @apply), as the Play CDN reads them.
const CUSTOM = /<style\b[^>]*\btype=["']text\/tailwindcss["'][^>]*>([\s\S]*?)<\/style>/gi;

/**
 * The CSS Tailwind generates for the classes in `html`, or "" when the page doesn't load Tailwind. `base` is
 * tailwindcss/index.css (theme, preflight, utilities). A fresh compiler each time (~5-10 ms): a reused one keeps the
 * CSS of every class it has seen, so a class the learner deletes would still apply.
 */
export async function tailwindCss(html: string, base: string): Promise<string> {
  if (!usesTailwind(html)) return "";
  const custom = [...html.matchAll(CUSTOM)].map((m) => m[1]).join("\n");
  const classes = [...html.matchAll(/\bclass=["']([^"']*)["']/gi)].flatMap((m) => m[1]!.split(/\s+/)).filter(Boolean);
  try {
    // static: every theme variable is defined, used or not, so a check like "var(--color-teal-600)" means teal on any
    // page (Tailwind normally emits only the variables the page uses; on others the check would compare nothing).
    return (await compile(`${base.replace("@theme default {", "@theme default static {")}\n${custom}`)).build(classes);
  } catch {
    return ""; // the page's own Tailwind CSS doesn't compile (e.g. @apply of an unknown class): no styles, like the CDN
  }
}
