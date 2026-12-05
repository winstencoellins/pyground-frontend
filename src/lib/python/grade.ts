import type { RunResult } from "./runner";

/** One exercise test: the answers typed into input(), in order, and the exact printed output. */
export type ExerciseTest = { input?: string[]; output: string };

export type Verdict =
  | { pass: true }
  | { pass: false; reason: "output"; got: string }
  | { pass: false; reason: "error"; got: string }
  | { pass: false; reason: Exclude<RunResult["status"], "ok" | "error"> };

/** Trailing spaces on a line and blank lines at the end don't count; everything else must match. */
export const normalize = (text: string) =>
  text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd();

/** For printed HTML from templates: indentation and blank lines don't count either, as in a browser. */
export const normalizeHtml = (text: string) =>
  text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

export function grade(test: ExerciseTest, result: RunResult, html = false): Verdict {
  const printed = (kind: "out" | "err") =>
    result.out
      .filter(([k]) => k === kind)
      .map(([, text]) => text)
      .join("");
  if (result.status === "error") return { pass: false, reason: "error", got: printed("err").trimEnd() };
  if (result.status !== "ok") return { pass: false, reason: result.status };
  const norm = html ? normalizeHtml : normalize;
  const got = norm(printed("out"));
  return got === norm(test.output) ? { pass: true } : { pass: false, reason: "output", got };
}
