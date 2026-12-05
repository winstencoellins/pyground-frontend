import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { webDoc } from "./grade";
import { tailwindCss } from "./tailwind-core";

const base = readFileSync(require.resolve("tailwindcss/index.css"), "utf8");
const TAG = '<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>';

describe("tailwindCss", () => {
  it("is empty for a page without the Tailwind script", async () => {
    expect(await tailwindCss('<p class="p-4">hi</p>', base)).toBe("");
  });

  it("builds only the classes the page uses now, plus its own @theme", async () => {
    const page = `${TAG}<style type="text/tailwindcss">@theme { --color-warung: #0d9488; }</style>`;
    const css = await tailwindCss(`${page}<p class="p-4 bg-warung md:flex">hi</p>`, base);
    expect(css).toContain(".p-4");
    expect(css).toContain(".bg-warung");
    expect(css).toContain("md\\:flex");
    // A fresh compiler each call: a deleted class's CSS doesn't linger.
    expect(await tailwindCss(`${page}<p class="m-2">hi</p>`, base)).not.toContain(".p-4");
  });

  it("defines every theme variable, even unused ones (checks compare against them)", async () => {
    expect(await tailwindCss(`${TAG}<p class="p-4">hi</p>`, base)).toContain("--color-teal-600:");
  });

  it("gives no CSS rather than throwing when the page's own Tailwind CSS is broken", async () => {
    const page = `${TAG}<style type="text/tailwindcss">.x { @apply not-a-class; }</style><p class="x">hi</p>`;
    expect(await tailwindCss(page, base)).toBe("");
  });
});

describe("webDoc with Tailwind", () => {
  it("swaps the script tag for the compiled CSS, so previews never run scripts", () => {
    expect(webDoc(`<head>${TAG}</head>`, "", ".p-4{}")).toBe("<head><style>.p-4{}</style></head>");
    expect(webDoc(`<head>${TAG}</head>`)).toBe("<head><style></style></head>");
  });
});
