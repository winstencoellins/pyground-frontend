"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type Route, requestPage } from "@/lib/python/runner";

/** Every complete HTML page in the printed output (Flask responses printed with get_data). */
export function htmlPages(text: string): string[] {
  return text.match(/<!doctype html[\s\S]*?<\/html>|<html[\s\S]*?<\/html>/gi) ?? [];
}

/**
 * The requests a program makes with its test client (client.get("/menu"), app.test_client().post('/login', …)),
 * in order. A printed page doesn't say which URL it came from, so these stand in for its address. Route
 * decorators (@app.get("/menu")) say what the app answers, not what was asked, so they don't count.
 */
export function requestCalls(code: string): { method: string; path: string }[] {
  const calls = code.replace(/^[ \t]*@.*$/gm, "");
  return [...calls.matchAll(/\.(get|post|put|patch|delete|open)\(\s*f?["'](\/[^"'{]*)/g)].map((m) => ({
    method: m[1] === "open" ? "GET" : m[1]!.toUpperCase(),
    path: m[2]!,
  }));
}

/**
 * Where the browser starts when the program printed no page: the first page it asked for with GET (later ones are
 * often the lesson's deliberate 404 or error), else the app's first GET route without parameters, else nowhere:
 * opening a POST-only or missing route would only greet the learner with a 405 or 404.
 */
export function startPath(calls: { method: string; path: string }[], routes: Route[]): string | null {
  return (
    calls.find((c) => c.method === "GET")?.path ??
    routes.find(([rule, methods]) => methods.includes("GET") && !rule.includes("<"))?.[0] ??
    null
  );
}

/*
 * Runs inside the preview frame (sandboxed: scripts and forms, but no same-origin, popups or top navigation).
 * Turns link clicks and form submits into messages to the playground, which asks the Flask app for the page.
 * The frame can't navigate itself: its base URL is this site, which the CSP refuses to frame.
 * A plain string, so the bundler can't rewrite it. HERE is replaced with the page's path as a JSON string.
 */
const INTERCEPT = `(function (here) {
  var app = "http://app";
  function send(method, url, form) {
    parent.postMessage({ pyground: "nav", method: method, url: url.pathname + url.search, form: form || [] }, "*");
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute("href");
    if (href.charAt(0) === "#") {
      var to = document.getElementById(decodeURIComponent(href.slice(1)));
      if (to) to.scrollIntoView();
      return;
    }
    var url = new URL(href, app + here);
    if (url.origin === app) send("GET", url); // links to other sites do nothing
  }, true);
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var method = (form.getAttribute("method") || "get").toUpperCase();
    var url = new URL(form.getAttribute("action") || here, app + here);
    var data = [];
    new FormData(form, e.submitter).forEach(function (v, k) { if (typeof v === "string") data.push([k, v]); });
    if (method === "GET") {
      url.search = new URLSearchParams(data).toString();
      send("GET", url);
    } else send(method, url, data);
  }, true);
})(HERE);`;

/**
 * Makes a page self-contained for the preview frame:
 * - the stylesheets it links from /static/ are inlined from the playground's file tabs, so the student's CSS shows;
 * - with a live app (browse), links and forms go to the app through INTERCEPT; without one, links open a
 *   "new window", which the sandbox (no allow-popups) silently refuses, so the snapshot stays put.
 */
export function previewDoc(page: string, files: Record<string, string>, here = "/", browse = false): string {
  const doc = page.replace(/<link\b[^>]*?href=["']\/static\/([^"']+)["'][^>]*>/gi, (tag, path: string) => {
    const css = files[`static/${path}`];
    return css === undefined ? tag : `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`;
  });
  const head = browse
    ? `<script>${INTERCEPT.replace("HERE", () => JSON.stringify(here).replace(/</g, "\\u003c"))}</script>`
    : '<base target="_blank">';
  // Right after <head> if there is one (a <base> must come before the links it applies to), else first.
  return /<head\b[^>]*>/i.test(doc) ? doc.replace(/<head\b[^>]*>/i, (h) => `${h}${head}`) : head + doc;
}

/** A navigation message from the frame. It runs student code too, so everything is checked. */
export function isNav(d: unknown): d is { method: string; url: string; form: [string, string][] } {
  const m = d as { pyground?: unknown; method?: unknown; url?: unknown; form?: unknown } | null;
  return (
    m?.pyground === "nav" &&
    typeof m.method === "string" &&
    /^(GET|POST|PUT|PATCH|DELETE)$/.test(m.method) &&
    typeof m.url === "string" &&
    m.url.startsWith("/") &&
    !m.url.startsWith("//") &&
    m.url.length <= 2000 &&
    Array.isArray(m.form) &&
    m.form.length <= 200 &&
    m.form.every(
      (p) => Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === "string" && x.length <= 10_000),
    )
  );
}

type Labels = {
  page: string;
  previous: string;
  next: string;
  frame: string;
  note: string;
  browseNote: string;
  address: string;
  go: string;
  back: string;
  loading: string;
  expired: string;
  log: string;
  notFound: string; // {path}
  notAllowed: string; // {path} {allow} {method}
  notAllowedGet: string;
  badRequest: string;
  serverError: string;
  otherError: string; // {code}
  routes: string;
};
type Live = {
  method: string;
  path: string;
  code: number;
  mime: string;
  body: string;
  log: string;
  allow: string;
  routes: Route[];
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));

/** Why a request failed, in words a learner can act on (a bare "HTTP 405" is a puzzle). */
function explain(live: Live, labels: Labels) {
  const v = {
    path: live.path.split("?")[0]!,
    method: live.method,
    // Flask adds HEAD and OPTIONS to every route on its own; the learner only wrote the rest.
    allow: live.allow
      .split(/,\s*/)
      .filter((m) => m && m !== "HEAD" && m !== "OPTIONS")
      .join(", "),
    code: live.code,
  };
  if (live.code === 404) return fill(labels.notFound, v);
  if (live.code === 405)
    return `${fill(labels.notAllowed, v)}${live.method === "GET" ? ` ${labels.notAllowedGet}` : ""}`;
  if (live.code === 400) return labels.badRequest;
  if (live.code >= 500) return labels.serverError;
  return fill(labels.otherError, v);
}

/**
 * The printed pages drawn like a browser would. With runId (the run left a Flask app running), it is a small
 * browser too: an address bar, Back, and links and forms that really ask the app for the next page.
 * Give it key={runId} so a new run starts a fresh history.
 */
export function HtmlPreview({
  pages,
  files,
  calls = [],
  routes = [],
  runId,
  labels,
}: {
  pages: string[];
  files: Record<string, string>;
  /** requestCalls() of the program: page n is taken to come from call n when they pair up, else the last. */
  calls?: { method: string; path: string }[];
  /** The app's routes after the run (RunResult.routes). */
  routes?: Route[];
  runId?: number;
  labels: Labels;
}) {
  const [i, setI] = useState(0);
  const [history, setHistory] = useState<Live[]>([]);
  const guess = (n: number) => (calls.length === pages.length ? calls[n]?.path : calls.at(-1)?.path) ?? "/";
  const start = pages.length ? null : startPath(calls, routes);
  const [address, setAddress] = useState(() => (pages.length ? guess(0) : (start ?? "/")));
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const live = history.at(-1);
  const browse = runId !== undefined && !expired;

  async function open(method: string, url: string, form: [string, string][] = []) {
    if (runId === undefined || expired || busy) return;
    setBusy(true);
    const r = await requestPage(runId, method, url, form);
    setBusy(false);
    if (r.status !== "ok") return setExpired(true);
    setHistory((h) => [...h, { ...r, method }]);
    setAddress(r.path);
  }
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  });

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !isNav(e.data)) return;
      void openRef.current(e.data.method, e.data.url, e.data.form);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Nothing printed but an app is running (e.g. a JSON API): open the page it asked for first.
  useEffect(() => {
    if (start) void openRef.current("GET", start);
  }, [start]);

  function back() {
    const rest = history.slice(0, -1);
    setHistory(rest);
    setAddress(rest.at(-1)?.path ?? (pages.length ? guess(at) : (start ?? "/")));
  }

  function turn(n: number) {
    setI(n);
    setAddress(guess(n));
  }

  const button =
    "inline-flex h-8 items-center gap-1 rounded-full border bg-background px-3 font-sans text-[0.8rem] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-40";
  const at = Math.min(i, Math.max(pages.length - 1, 0));
  const html = live ? (live.mime === "text/html" ? live.body : null) : (pages[at] ?? null);
  const failed = live && live.code >= 400;
  const appRoutes = live?.routes ?? routes;
  // Routes are worth listing when the learner is lost: a 404 or 405.
  const showRoutes = browse && appRoutes.length > 0 && failed && live.code < 500;

  return (
    <div className="grid gap-2">
      {browse && (
        <form
          className="flex items-center gap-1.5 font-sans"
          onSubmit={(e) => {
            e.preventDefault();
            void open("GET", address.startsWith("/") ? address : `/${address}`);
          }}
        >
          <button type="button" className={button} disabled={history.length === 0 || busy} onClick={back}>
            <ArrowLeft className="size-3.5" aria-hidden />
            <span className="max-sm:sr-only">{labels.back}</span>
          </button>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            aria-label={labels.address}
            spellCheck={false}
            autoCapitalize="off"
            className="h-8 min-w-0 flex-1 rounded-full border bg-background px-3 font-mono text-[16px] outline-none focus-visible:ring-4 focus-visible:ring-ring/50 sm:text-[0.8rem]"
          />
          <button type="submit" className={button} disabled={busy}>
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-label={labels.loading} /> : labels.go}
          </button>
        </form>
      )}
      {!live && pages.length > 1 && (
        <div className="flex items-center gap-2 font-sans text-[0.8rem]">
          <button type="button" className={button} disabled={at === 0} onClick={() => turn(at - 1)}>
            {labels.previous}
          </button>
          <span className="text-muted-foreground tabular-nums">
            {fill(labels.page, { n: at + 1, total: pages.length })}
          </span>
          <button type="button" className={button} disabled={at === pages.length - 1} onClick={() => turn(at + 1)}>
            {labels.next}
          </button>
        </div>
      )}
      {failed && (
        <div
          role="status"
          className="grid gap-0.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 font-sans text-[0.8rem]"
        >
          <p className="my-0 font-semibold text-destructive tabular-nums">
            HTTP {live.code} · {live.method} {live.path}
          </p>
          <p className="my-0">{explain(live, labels)}</p>
        </div>
      )}
      {showRoutes && (
        <div className="flex flex-wrap items-center gap-1.5 font-sans text-[0.8rem]">
          <span className="text-muted-foreground">{labels.routes}</span>
          {appRoutes.map(([rule, methods]) =>
            methods.includes("GET") && !rule.includes("<") ? (
              <button
                key={rule}
                type="button"
                disabled={busy}
                onClick={() => void open("GET", rule)}
                className="h-7 rounded-full border bg-background px-2.5 font-mono text-[0.75rem] outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
              >
                {methods.join("/")} {rule}
              </button>
            ) : (
              // POST-only or with a parameter: shown so the learner sees it exists, but not a link.
              <span
                key={rule}
                className="rounded-full border border-dashed px-2.5 py-0.5 font-mono text-[0.75rem] text-muted-foreground"
              >
                {methods.join("/")} {rule}
              </span>
            ),
          )}
        </div>
      )}
      {html !== null ? (
        <iframe
          ref={frame}
          // Scripts only for the link/form interceptor; no same-origin, so nothing in it can reach this site.
          sandbox={browse ? "allow-scripts allow-forms" : ""}
          srcDoc={previewDoc(html, files, live?.path ?? guess(at), browse)}
          title={labels.frame}
          className="h-80 w-full rounded-lg border bg-white"
        />
      ) : live ? (
        <pre className="m-0 max-h-80 overflow-auto rounded-lg border bg-background p-3 whitespace-pre-wrap">
          {live.body}
        </pre>
      ) : null}
      {live?.log && (
        // A crash's traceback is the answer, so it starts open; print() output from a view starts folded.
        <details key={history.length} open={live.code >= 500} className="font-sans text-[0.8rem]">
          <summary className="cursor-pointer font-semibold text-muted-foreground">{labels.log}</summary>
          <pre className="mt-1 mb-0 max-h-48 overflow-auto font-mono whitespace-pre-wrap text-destructive">
            {live.log}
          </pre>
        </details>
      )}
      <p className="my-0 font-sans text-[0.78rem] text-muted-foreground">
        {expired ? labels.expired : browse ? labels.browseNote : labels.note}
      </p>
    </div>
  );
}
