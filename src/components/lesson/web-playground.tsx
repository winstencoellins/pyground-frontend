"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { css as cssLang } from "@codemirror/lang-css";
import { html as htmlLang } from "@codemirror/lang-html";
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { Check, CircleCheck, Loader2, Monitor, RotateCcw, Smartphone, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { gradeWeb, webDoc, type WebCheck } from "@/lib/web/grade";
import { pageTailwind, useTailwind } from "@/lib/web/tailwind";
import { cn, fill } from "@/lib/utils";
import { highlight, theme } from "./playground";
import type messages from "../../../messages/id.json";

/** The preview's screens: a phone, and a small laptop (md: on, lg: off, the width the lesson checks assume). */
const PHONE_WIDTH = 375;
const DESKTOP_WIDTH = 960;
const PREVIEW_HEIGHT = 320;

export type WebLabels = (typeof messages)["Web"];

const HTML = "index.html";
const CSS = "style.css";

/**
 * An HTML (and CSS) editor with the page rendered next to it, updated as the learner types. No Python involved.
 * With `checks` it is an exercise: "Check" grades the rendered page (see gradeWeb).
 */
export function WebPlayground({
  html,
  css,
  labels,
  checks,
  onChecked,
}: {
  html: string;
  /** Adds a style.css tab; index.html applies it through <link rel="stylesheet" href="style.css">. */
  css?: string;
  labels: WebLabels;
  checks?: WebCheck[];
  onChecked?: (passed: boolean) => void;
}) {
  const initial = useMemo(
    (): Record<string, string> =>
      css === undefined ? { [HTML]: html.trim() } : { [HTML]: html.trim(), [CSS]: css.trim() },
    [html, css],
  );
  const names = Object.keys(initial);
  const [tab, setTab] = useState(HTML);
  const [texts, setTexts] = useState(initial); // what the preview shows (follows the editors after a short pause)
  const [narrow, setNarrow] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0); // the pane's inner width
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setRoom(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const screen = narrow ? PHONE_WIDTH : DESKTOP_WIDTH;
  const scale = room ? Math.min(1, room / screen) : 1;
  const [results, setResults] = useState<boolean[] | null>(null);
  const [checking, setChecking] = useState(false);
  const states = useRef<Record<string, EditorState>>({});
  const makeState = useRef<(name: string) => EditorState>(null!);
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const loaded = useRef<() => void>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tabRef = useRef(tab);

  function current() {
    const all: Record<string, string> = {};
    for (const name of names) {
      const state = name === tabRef.current ? view.current?.state : states.current[name];
      all[name] = state ? state.doc.toString() : initial[name]!;
    }
    return all;
  }
  const currentRef = useRef(current);
  useEffect(() => {
    tabRef.current = tab;
    currentRef.current = current;
  });

  useEffect(() => {
    const create = (name: string) =>
      EditorState.create({
        doc: initial[name] ?? "",
        extensions: [
          lineNumbers(),
          EditorView.lineWrapping,
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentUnit.of("  "),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          name === CSS ? cssLang() : htmlLang(),
          syntaxHighlighting(highlight),
          theme,
          EditorView.contentAttributes.of({ "aria-label": fill(labels.editor, { file: name }) }),
          EditorView.updateListener.of((u) => {
            if (!u.docChanged) return;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setTexts(currentRef.current()), 350);
          }),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        ],
      });
    makeState.current = create;
    states.current = {};
    const v = new EditorView({ parent: host.current!, state: create(HTML) });
    view.current = v;
    return () => {
      clearTimeout(timer.current);
      v.destroy();
    };
  }, [initial, labels.editor]);

  function switchTo(name: string) {
    if (name === tab) return;
    const v = view.current!;
    states.current[tab] = v.state;
    v.setState(states.current[name] ?? makeState.current(name));
    setTab(name);
  }

  function reset() {
    states.current = {};
    view.current!.setState(makeState.current(tab));
    setTexts(initial);
    setResults(null);
  }

  const tailwind = useTailwind(texts[HTML] ?? "");
  const doc = webDoc(texts[HTML] ?? "", texts[CSS], tailwind);
  // A stylesheet with rules that the page never links: the most common "my CSS does nothing" moment.
  const unlinked =
    css !== undefined && (texts[CSS] ?? "").trim() !== "" && !/href=["'](\.\/)?style\.css["']/i.test(texts[HTML] ?? "");

  /** Links can't leave the preview; #anchors scroll inside it and forms don't submit (there's no server here). */
  function onLoad() {
    const d = frame.current?.contentDocument;
    if (d) {
      d.addEventListener("click", (e) => {
        const a = (e.target as Element | null)?.closest?.("a[href]");
        if (!a) return;
        e.preventDefault();
        const href = a.getAttribute("href")!;
        if (href.startsWith("#")) d.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView();
      });
      d.addEventListener("submit", (e) => e.preventDefault());
    }
    loaded.current?.();
    loaded.current = null;
  }

  async function check() {
    if (!checks || checking) return;
    setChecking(true);
    setResults(null);
    // Checks assume the laptop screen (md: on), as the lessons say: grade there, even from the phone view.
    if (narrow) {
      setNarrow(false);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    clearTimeout(timer.current);
    const now = currentRef.current();
    const next = webDoc(now[HTML] ?? "", now[CSS], await pageTailwind(now[HTML] ?? ""));
    // Grade the page as it is now: wait for the frame to show the latest text (and its Tailwind CSS, which can
    // arrive one render later) first.
    while (frame.current && frame.current.srcdoc !== next) {
      await new Promise<void>((resolve) => {
        loaded.current = resolve;
        setTexts(now);
      });
    }
    const d = frame.current?.contentDocument;
    const out = d ? gradeWeb(d, checks) : checks.map(() => false);
    setResults(out);
    setChecking(false);
    onChecked?.(out.every(Boolean));
  }

  const passed = results?.filter(Boolean).length ?? 0;
  const pill =
    "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[0.82rem] font-semibold whitespace-nowrap outline-none focus-visible:ring-4 focus-visible:ring-ring/50";

  return (
    <div className="my-6 overflow-hidden rounded-2xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div role="tablist" className="flex flex-wrap gap-1 pl-1 font-mono text-[0.78rem] text-muted-foreground">
          {names.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={name === tab}
              onClick={() => switchTo(name)}
              className={cn(
                "rounded-full px-2.5 py-1 outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
                name === tab ? "bg-primary/10 font-semibold text-primary-text" : "hover:bg-muted hover:text-foreground",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <button type="button" onClick={reset} className={cn(pill, "text-muted-foreground hover:text-foreground")}>
            <RotateCcw className="size-3.5" aria-hidden /> <span className="max-sm:sr-only">{labels.reset}</span>
          </button>
          {checks && (
            <button
              type="button"
              onClick={() => void check()}
              disabled={checking}
              className={cn(pill, "bg-primary px-4 text-primary-foreground disabled:opacity-60")}
            >
              {checking ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : (
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              )}
              {labels.check}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)]">
        {/* 16px on phones so iOS does not zoom in when the editor gets focus. */}
        <div ref={host} className="min-w-0 text-[16px] sm:text-[0.875rem]">
          <pre className="m-0 px-4 py-3 font-mono leading-[1.4] break-words whitespace-pre-wrap [&:not(:only-child)]:hidden">
            {initial[HTML]}
          </pre>
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start border-t bg-muted/40">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <p className="my-0 pl-1 text-[0.72rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {labels.preview}
            </p>
            <div role="group" aria-label={labels.width} className="flex gap-1 rounded-full border bg-background p-0.5">
              {([false, true] as const).map((n) => (
                <button
                  key={String(n)}
                  type="button"
                  aria-pressed={narrow === n}
                  aria-label={n ? labels.phone : labels.desktop}
                  title={n ? labels.phone : labels.desktop}
                  onClick={() => setNarrow(n)}
                  className={cn(
                    "grid size-7 place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
                    narrow === n ? "bg-primary/10 text-primary-text" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {n ? <Smartphone className="size-3.5" aria-hidden /> : <Monitor className="size-3.5" aria-hidden />}
                </button>
              ))}
            </div>
          </div>
          <div ref={box} className="px-3 pb-3">
            {/* The page renders at a real screen width (a phone, or a laptop at 960px, where md: classes apply but
                lg: don't, as in the checker) and is scaled down to fit the pane. */}
            <div
              className="mx-auto overflow-hidden rounded-xl border bg-white"
              style={{ width: Math.round(screen * scale), height: PREVIEW_HEIGHT }}
            >
              <iframe
                ref={frame}
                title={labels.frame}
                // Same origin so "Check" can read the page; no allow-scripts, so nothing in it runs.
                sandbox="allow-same-origin"
                srcDoc={doc}
                onLoad={onLoad}
                className="block origin-top-left border-0"
                style={{ width: screen, height: PREVIEW_HEIGHT / scale, transform: `scale(${scale})` }}
              />
            </div>
            {unlinked && <p className="mt-2 mb-0 text-[0.82rem] text-highlight-text">{labels.unlinked}</p>}
          </div>
        </div>
      </div>

      {checks && results && (
        <div aria-live="polite" className="grid gap-2 border-t bg-muted/40 px-4 py-3 text-[0.9rem]">
          <p className={cn("my-0 flex items-center gap-2 font-semibold", passed === checks.length && "text-success")}>
            {passed === checks.length && <CircleCheck className="size-5" aria-hidden />}
            {fill(passed === checks.length ? labels.allPassed : labels.someFailed, { passed, total: checks.length })}
          </p>
          <ul className="my-0 grid gap-1 pl-0">
            {checks.map((c, i) => (
              <li key={i} className="flex items-start gap-2">
                {results[i] ? (
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-label={labels.met} />
                ) : (
                  <X className="mt-0.5 size-4 shrink-0 text-destructive" aria-label={labels.unmet} />
                )}
                <span className={cn(!results[i] && "font-medium")}>
                  <Code>{c.name}</Code>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** `backticks` in a requirement become inline code. */
export function Code({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.88em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}
