// Pyground Python runner (module worker). Served as a static file rather than bundled, because Turbopack
// only builds classic workers and Pyodide 314 needs a module worker.
// input() cannot block without SharedArrayBuffer (which needs COOP/COEP headers that would break YouTube
// embeds and Midtrans Snap), so it raises _NeedInput and the page replays the run with the answers so far.
// Pyodide version: keep in sync with src/lib/python/config.ts. #35 (CSP) must allow cdn.jsdelivr.net.
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.7/full/pyodide.mjs";

const RUNNER = `
import base64, builtins, io, json, linecache, os, random, shutil, sys, tempfile, traceback, warnings

class _NeedInput(BaseException): pass
class _TooMuch(BaseException): pass

_LIMIT = 20000
_CHARTS = 6  # plt.show() figures per run; more is almost always a loop
# Flask programs from recent runs, kept for the playground's mini browser: run id -> [workdir, globals, client].
_kept = {}

def _flask_app(g):
    flask = sys.modules.get("flask")
    if flask is None:
        return None
    app = g.get("app")
    if isinstance(app, flask.Flask):
        return app
    return next((v for v in g.values() if isinstance(v, flask.Flask)), None)

def _routes(app):
    # The app's own routes (not /static), with the methods a learner wrote: the preview's map of what can be opened.
    return [[r.rule, sorted(r.methods - {"HEAD", "OPTIONS"})] for r in app.url_map.iter_rules() if r.endpoint != "static"]

def _run(code, inputs, seed, echo=True, files="{}", keep_id=0):
    out, size = [], [0]
    def emit(kind, text, check=True):
        size[0] += len(text)
        if check and size[0] > _LIMIT:
            raise _TooMuch()
        if out and out[-1][0] == kind and kind != "img":  # every chart is its own chunk
            out[-1][1] += text
        else:
            out.append([kind, text])
    class W:
        def __init__(self, kind): self.kind = kind
        def write(self, text): emit(self.kind, text); return len(text)
        def flush(self): pass
    queue = list(inputs)
    def fake_input(prompt=""):
        # Checking an exercise compares printed output only, so prompts and typed answers are not echoed.
        if echo:
            sys.stdout.write(str(prompt))
        if not queue:
            raise _NeedInput()
        value = queue.pop(0)
        if echo:
            sys.stdout.write(value + "\\n")
        return value

    # Extra files (e.g. templates/index.html) go in a fresh folder that becomes the working directory, which is
    # where Flask(__name__) looks for templates/ when main.py has no path: same layout as the learner's computer.
    home, workdir = os.getcwd(), tempfile.mkdtemp()
    for path, text in json.loads(files).items():
        full = os.path.join(workdir, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(text)
    os.chdir(workdir)
    random.seed(seed)
    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    saved = sys.stdout, sys.stderr, builtins.input
    sys.stdout, sys.stderr, builtins.input = W("out"), W("err"), fake_input
    status = "ok"
    g = {"__name__": "__main__"}
    # Stage 6 (data): plt.show() puts each open figure in the output as a PNG, where the learner's computer would
    # open a window. Checking an exercise (no echo) grades printed text only, so it skips the drawing.
    plt = None
    if "matplotlib" in code:
        try:
            import matplotlib
            matplotlib.use("Agg")
            import matplotlib.pyplot as plt
            plt.close("all")
            charts = [0]
            def show(*args, **kwargs):
                for n in plt.get_fignums() if echo else []:
                    charts[0] += 1
                    if charts[0] > _CHARTS:
                        raise _TooMuch()
                    buf = io.BytesIO()
                    with warnings.catch_warnings():  # Pyodide's matplotlib warns about its own internals here
                        warnings.simplefilter("ignore")
                        plt.figure(n).savefig(buf, format="png", dpi=100, bbox_inches="tight")
                    emit("img", "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(), check=False)
                plt.close("all")
            plt.show = show
        except ImportError:
            plt = None  # not installed: the import in the learner's code raises the familiar error
    try:
        exec(compile(code, "main.py", "exec"), g)
    except _NeedInput:
        status = "input"
    except _TooMuch:
        status = "limit"
    except SystemExit:
        pass
    except BaseException as e:
        # Hide the runner's own frames so the traceback starts at the learner's code.
        tb = e.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != "main.py":
            tb = tb.tb_next
        emit("err", "".join(traceback.format_exception(type(e), e, tb)), check=False)
        status = "error"
    finally:
        sys.stdout, sys.stderr, builtins.input = saved
        os.chdir(home)
        if plt:
            plt.close("all")  # figures never shown stay unshown, as in a script on the learner's computer
    # A finished Flask program stays alive (app, files, its test client's cookies) so the page can browse it.
    app = keep_id and status in ("ok", "error") and _flask_app(g)
    routes = _routes(app) if app else []
    if not routes:
        app = None  # e.g. a database lesson that only uses app_context(): nothing to browse
    if app:
        _kept[keep_id] = [workdir, g, None]
        while len(_kept) > 3:  # every playground on the page shares this worker: keep the last few
            shutil.rmtree(_kept.pop(next(iter(_kept)))[0], ignore_errors=True)
    else:
        shutil.rmtree(workdir, ignore_errors=True)
    return json.dumps({"status": status, "out": out, "app": bool(app), "routes": routes})

def _request(run_id, method, url, form):
    kept = _kept.get(run_id)
    if kept is None:
        return json.dumps({"status": "expired"})
    workdir, g, client = kept
    app = _flask_app(g)
    if client is None:
        # The program's own test client, if it made one, so a login it did carries over; else a fresh one.
        from flask.testing import FlaskClient
        # (isinstance, not getattr: flask.request/session in globals raise outside a request)
        mine = [v for v in g.values() if isinstance(v, FlaskClient) and v.application is app]
        client = mine[0] if mine else app.test_client()
        kept[2] = client
    from werkzeug.datastructures import MultiDict
    home, saved, log = os.getcwd(), (sys.stdout, sys.stderr), io.StringIO()
    os.chdir(workdir)
    sys.stdout, sys.stderr = io.StringIO(), log  # print() in a view and Flask's error log go to the log
    try:
        r = client.open(url, method=method, data=MultiDict(json.loads(form)) if method != "GET" else None,
                        follow_redirects=True)
        req = r.request
        path = req.path + ("?" + req.query_string.decode() if req.query_string else "")
        body = r.get_data(as_text=True)
        return json.dumps({"status": "ok", "code": r.status_code, "path": path, "mime": r.mimetype,
                           "allow": r.headers.get("Allow", ""), "routes": _routes(app),
                           "body": body[:_LIMIT * 5], "log": (sys.stdout.getvalue() + log.getvalue())[-_LIMIT:]})
    except BaseException as e:  # TESTING=True propagates view errors instead of a 500 page
        tb = e.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != "main.py":
            tb = tb.tb_next
        return json.dumps({"status": "ok", "code": 500, "path": url, "mime": "text/plain", "body": "",
                           "allow": "", "routes": _routes(app),
                           "log": "".join(traceback.format_exception(type(e), e, tb))[-_LIMIT:]})
    finally:
        sys.stdout, sys.stderr = saved
        os.chdir(home)
`;

const ready = loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v314.0.7/full/" }).then((py) => {
  py.runPython(RUNNER);
  return py;
});

ready.then(
  () => postMessage({ type: "ready" }),
  (e) => postMessage({ type: "load-error", message: String(e) }),
);

// Stage 4 (Flask): pure-Python wheels served from /wheels (the CSP blocks PyPI); the rest comes from the
// Pyodide CDN. Installed once per worker, on the first program that imports them (see packagesFor in runner.ts).
const WHEELS = {
  flask: [
    "flask-3.1.3-py3-none-any.whl",
    "werkzeug-3.1.9-py3-none-any.whl",
    "itsdangerous-2.2.0-py3-none-any.whl",
    "blinker-1.9.0-py3-none-any.whl",
    "Flask_Login-0.6.3-py3-none-any.whl",
  ],
  sql: ["flask_sqlalchemy-3.1.1-py3-none-any.whl"],
  crypto: [],
  data: [],
};
const CDN = {
  flask: ["micropip", "jinja2", "click"],
  sql: ["sqlalchemy"],
  crypto: ["pycryptodome"],
  data: ["pandas", "matplotlib"], // Stage 6; numpy and the rest come along as dependencies
};
// Pyodide's hashlib has no OpenSSL, so werkzeug's password hashing (scrypt, pbkdf2) would fail: back them with pycryptodome.
const SHIM = {
  crypto: `
import hashlib
from Crypto.Protocol import KDF
from Crypto.Hash import SHA1, SHA256, SHA512

def _scrypt(password, *, salt, n, r, p, maxmem=0, dklen=64):
    return KDF.scrypt(password, salt, dklen, N=n, r=r, p=p)

def _pbkdf2_hmac(hash_name, password, salt, iterations, dklen=None):
    mod = {"sha1": SHA1, "sha256": SHA256, "sha512": SHA512}[hash_name]
    return KDF.PBKDF2(password, salt, dklen or mod.digest_size, count=iterations, hmac_hash_module=mod)

hashlib.scrypt = _scrypt
hashlib.pbkdf2_hmac = _pbkdf2_hmac
`,
};
const installed = {};

async function install(py, group) {
  installed[group] ??= (async () => {
    await py.loadPackage(CDN[group]);
    if (WHEELS[group].length) {
      const urls = WHEELS[group].map((w) => new URL(`/wheels/${w}`, location.origin).href);
      const micropip = py.pyimport("micropip");
      await micropip.install.callKwargs(urls, { deps: false });
      micropip.destroy();
    }
    if (SHIM[group]) py.runPython(SHIM[group]);
  })();
  try {
    await installed[group];
  } catch (err) {
    delete installed[group]; // retry on the next run
    throw err;
  }
}

onmessage = async (e) => {
  if (e.data.type === "packages") {
    const { id, groups } = e.data;
    try {
      const py = await ready;
      for (const g of groups) await install(py, g);
      postMessage({ type: "packages", id, ok: true });
    } catch (err) {
      postMessage({ type: "packages", id, ok: false, message: String(err) });
    }
    return;
  }
  if (e.data.type === "request") {
    const { id, runId, method, url, form } = e.data;
    const py = await ready;
    const request = py.globals.get("_request");
    try {
      postMessage({ ...JSON.parse(request(runId, method, url, JSON.stringify(form))), type: "response", id });
    } catch (err) {
      postMessage({ type: "response", id, status: "crash", log: String(err) });
    } finally {
      request.destroy();
    }
    return;
  }
  const { id, code, inputs, seed, echo = true, files = {} } = e.data;
  const py = await ready;
  const run = py.globals.get("_run");
  const pyInputs = py.toPy(inputs);
  try {
    // Only runs (echo) are kept for browsing; checking an exercise runs many times and keeps nothing.
    const result = run(code, pyInputs, seed, echo, JSON.stringify(files), echo ? id : 0);
    postMessage({ type: "result", id, ...JSON.parse(result) });
  } catch (err) {
    postMessage({ type: "result", id, status: "crash", out: [["err", String(err)]] });
  } finally {
    pyInputs.destroy();
    run.destroy();
  }
};
