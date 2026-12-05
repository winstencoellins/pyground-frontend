/**
 * One requirement of an HTML/CSS exercise, checked against the learner's rendered page.
 * The elements matching `selector` must exist (exactly `count` of them when given), and at least one of them must
 * have all of `text` (its text, spaces squashed), `attr` (exact attribute values) and `style` (computed CSS values;
 * longhand properties, written the way a stylesheet would: "teal", "1.5rem", "bold").
 */
export type WebCheck = {
  name: string;
  selector: string;
  count?: number;
  text?: string;
  attr?: Record<string, string>;
  style?: Record<string, string>;
};

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * The computed form of `value` for `prop` on `el`: the same browser computes it on a shallow copy of `el` placed right
 * next to it, so units, inheritance and the parent's layout resolve exactly as they do for `el`
 * ("teal" -> "rgb(0, 128, 128)", "bold" -> "700", "1.5" line-height -> px, inline-block in a flex row -> block).
 */
function expected(el: Element, prop: string, value: string): string {
  const doc = el.ownerDocument;
  const probe = el.cloneNode(false) as HTMLElement;
  probe.removeAttribute("id"); // keeps #id rules from matching twice; inline styles beat them anyway
  probe.style.setProperty(prop, value);
  // A border or outline width only counts with a style, so a "border-top-width: 2px" check needs one on the copy.
  const side = /^(border(?:-(?:top|right|bottom|left))?|outline)-width$/.exec(prop);
  if (side) probe.style.setProperty(`${side[1]}-style`, "solid");
  probe.style.setProperty("visibility", "hidden");
  if (el === doc.documentElement) doc.documentElement.append(probe);
  else el.after(probe);
  try {
    return doc.defaultView!.getComputedStyle(probe).getPropertyValue(prop);
  } finally {
    probe.remove();
  }
}

/** One boolean per check, in order. `doc` is the rendered page (a same-origin frame's document). */
export function gradeWeb(doc: Document, checks: WebCheck[]): boolean[] {
  const view = doc.defaultView!;
  return checks.map((c) => {
    let els: Element[];
    try {
      els = [...doc.querySelectorAll(c.selector)];
    } catch {
      return false; // a selector the browser can't parse never matches
    }
    if (c.count !== undefined ? els.length !== c.count : els.length === 0) return false;
    if (els.length === 0) return true; // count: 0, "must not exist"
    return els.some(
      (el) =>
        (c.text === undefined || squash(el.textContent ?? "") === squash(c.text)) &&
        Object.entries(c.attr ?? {}).every(([k, v]) => el.getAttribute(k) === v) &&
        Object.entries(c.style ?? {}).every(
          ([k, v]) => view.getComputedStyle(el).getPropertyValue(k) === expected(el, k, v),
        ),
    );
  });
}

/** Tailwind's Play CDN line (from its docs). In the playground it means "this page uses Tailwind". */
const TAILWIND_TAG = /<script\b[^>]*\bsrc=["'][^"']*@tailwindcss\/browser[^"']*["'][^>]*>\s*<\/script>/gi;

export const usesTailwind = (html: string) => new RegExp(TAILWIND_TAG.source, "i").test(html);

const style = (css: string) => `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`;

/**
 * The page the learner sees: index.html with `<link href="style.css">` replaced by the style.css tab's text, so a
 * stylesheet only applies when the page links it, as on a real site. Likewise the Tailwind script tag becomes
 * `tailwind`, the CSS compiled from the page's classes (see lib/web/tailwind.ts): previews never run scripts.
 */
export function webDoc(html: string, css = "", tailwind = ""): string {
  return html
    .replace(/<link\b[^>]*?href=["'](?:\.\/)?style\.css["'][^>]*>/gi, () => style(css))
    .replace(TAILWIND_TAG, () => style(tailwind));
}
