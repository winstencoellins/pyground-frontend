import { RUN_TIMEOUT_MS, WORKER_URL } from "./config";

/** "img" is a chart from plt.show(): a PNG data URL. */
export type OutputChunk = [kind: "out" | "err" | "img", text: string];
export type RunStatus = "ok" | "error" | "input" | "limit" | "timeout" | "stopped" | "crash" | "offline";
/** A Flask route as the program defined it: its rule ("/buku/<int:id>") and methods (["GET", "POST"]). */
export type Route = [rule: string, methods: string[]];
/** runId is set when the program left a Flask app running, which requestPage() can then browse. */
export type RunResult = { status: RunStatus; out: OutputChunk[]; runId?: number; routes?: Route[] };
export type PageResult =
  | {
      status: "ok";
      code: number;
      path: string;
      mime: string;
      body: string;
      log: string;
      allow: string; // the Allow header of a 405: the methods the route does take
      routes: Route[]; // read again on every request: a view may have registered more
    }
  | { status: "expired" | "timeout" | "crash" | "stopped" | "offline" };

// One worker shared by every playground on the page. Killing it is the only way to stop a run
// (no SharedArrayBuffer), so a timeout or Stop costs a reload of Python from the browser cache.
let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let loaded = false;
let cancel: ((r: RunResult) => void) | null = null;
let queue: Promise<unknown> = Promise.resolve();
let nextId = 0;
// Package groups already installed in the current worker (reset when it is killed).
let packages = new Set<string>();

/** Extra packages a program needs: Flask lessons (Stage 6) run Flask, data lessons (Stage 7) pandas and matplotlib. */
export function packagesFor(code: string) {
  const groups: string[] = [];
  if (/^\s*(?:from|import)\s+flask/m.test(code)) groups.push("flask");
  if (/^\s*(?:from|import)\s+(?:flask_sqlalchemy|sqlalchemy)/m.test(code)) groups.push("flask", "sql");
  // Password hashing: Flask-Login lessons. The worker backs hashlib.scrypt with pycryptodome.
  if (/werkzeug\.security|password_hash/.test(code)) groups.push("flask", "crypto");
  if (/^\s*(?:from|import)\s+(?:pandas|numpy|matplotlib)/m.test(code)) groups.push("data");
  return [...new Set(groups)];
}

function kill() {
  worker?.terminate();
  worker = null;
  ready = null;
  loaded = false;
  packages = new Set();
}

/** Starts loading Python (e.g. when an editor gets focus) so the first run is faster. */
export function warmUp() {
  if (worker) return;
  const w = new Worker(WORKER_URL, { type: "module" });
  worker = w;
  ready = new Promise<void>((resolve, reject) => {
    w.addEventListener("message", (e) => {
      if (e.data.type === "ready") resolve();
      if (e.data.type === "load-error") reject(new Error(e.data.message));
    });
    w.addEventListener("error", (e) => reject(e));
  }).then(() => {
    loaded = true;
  });
  ready.catch(() => {
    if (worker === w) kill();
  });
}

export function stopPython() {
  cancel?.({ status: "stopped", out: [] });
}

/** Runs one program; runs from several playgrounds wait their turn. */
export function runPython(
  code: string,
  inputs: string[],
  seed: number,
  onPhase: (phase: "loading" | "running") => void,
  echo = true,
  files: Record<string, string> = {},
): Promise<RunResult> {
  const job = queue.then(() => execute(code, inputs, seed, onPhase, echo, files));
  queue = job.catch(() => {});
  return job;
}

async function execute(
  code: string,
  inputs: string[],
  seed: number,
  onPhase: (p: "loading" | "running") => void,
  echo: boolean,
  files: Record<string, string>,
) {
  warmUp();
  const w = worker!;
  if (!loaded) {
    onPhase("loading");
    // Stop during a slow first download gives up on this run; Python keeps loading for the next one.
    const stopped = new Promise<RunResult>((resolve) => {
      cancel = resolve;
    });
    const early = await Promise.race([
      ready!.then(
        () => null,
        (e) => {
          console.error("Pyground: Python failed to load", e);
          return { status: "offline", out: [] } satisfies RunResult;
        },
      ),
      stopped,
    ]);
    cancel = null;
    if (early) return early;
  }
  const missing = packagesFor(code).filter((g) => !packages.has(g));
  if (missing.length) {
    // Downloading packages is loading, not running: it doesn't count towards the run timeout.
    onPhase("loading");
    const early = await installPackages(w, missing);
    if (early) return early;
  }
  onPhase("running");
  const id = ++nextId;
  return new Promise<RunResult>((resolve) => {
    const finish = (r: RunResult) => {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      cancel = null;
      resolve(r);
    };
    const stop = (r: RunResult) => {
      kill();
      finish(r);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data.type === "result" && e.data.id === id)
        finish({ status: e.data.status, out: e.data.out, ...(e.data.app ? { runId: id, routes: e.data.routes } : {}) });
    };
    // A wasm crash (e.g. very deep recursion) kills the worker's Python; start fresh next time.
    const onError = () => stop({ status: "crash", out: [] });
    const timer = setTimeout(() => stop({ status: "timeout", out: [] }), RUN_TIMEOUT_MS);
    cancel = stop;
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ id, code, inputs, seed, echo, files });
  });
}

function installPackages(w: Worker, groups: string[]) {
  const id = ++nextId;
  return new Promise<RunResult | null>((resolve) => {
    const finish = (r: RunResult | null) => {
      w.removeEventListener("message", onMessage);
      cancel = null;
      resolve(r);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data.type !== "packages" || e.data.id !== id) return;
      if (e.data.ok) groups.forEach((g) => packages.add(g));
      else console.error("Pyground: packages failed to load", e.data.message);
      finish(e.data.ok ? null : { status: "offline", out: [] });
    };
    cancel = finish;
    w.addEventListener("message", onMessage);
    w.postMessage({ type: "packages", id, groups });
  });
}

/**
 * Asks the Flask app a finished run left behind (see RunResult.runId) for one page, like a browser would: the
 * playground's mini browser. Waits its turn behind runs; a request that hangs is stopped like a run.
 */
export function requestPage(
  runId: number,
  method: string,
  url: string,
  form: [string, string][] = [],
): Promise<PageResult> {
  const job = queue.then(
    () =>
      new Promise<PageResult>((resolve) => {
        // A killed worker (timeout, Stop, crash) took the app with it.
        if (!worker || !loaded) return resolve({ status: "expired" });
        const w = worker;
        const id = ++nextId;
        const finish = (r: PageResult) => {
          clearTimeout(timer);
          w.removeEventListener("message", onMessage);
          w.removeEventListener("error", onError);
          cancel = null;
          resolve(r);
        };
        const stop = (r: PageResult) => {
          kill();
          finish(r);
        };
        const onMessage = (e: MessageEvent) => {
          if (e.data.type !== "response" || e.data.id !== id) return;
          finish(e.data as PageResult); // the extra type/id fields are harmless
        };
        const onError = () => stop({ status: "crash" });
        const timer = setTimeout(() => stop({ status: "timeout" }), RUN_TIMEOUT_MS);
        cancel = () => stop({ status: "stopped" });
        w.addEventListener("message", onMessage);
        w.addEventListener("error", onError);
        w.postMessage({ type: "request", id, runId, method, url, form });
      }),
  );
  queue = job.catch(() => {});
  return job;
}
