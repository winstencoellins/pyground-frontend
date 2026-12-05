import { describe, expect, it } from "bun:test";
import type { Route } from "@/lib/python/runner";
import { htmlPages, isNav, previewDoc, requestCalls, startPath } from "./html-preview";

describe("htmlPages", () => {
  it("finds each complete page among other printed lines", () => {
    const out = `200\n<!DOCTYPE html>\n<html lang="id"><body>A</body></html>\n302\n<!doctype html><html><body>B</body></html>\n`;
    expect(htmlPages(out)).toEqual([
      `<!DOCTYPE html>\n<html lang="id"><body>A</body></html>`,
      "<!doctype html><html><body>B</body></html>",
    ]);
  });
  it("ignores fragments and plain text", () => {
    expect(htmlPages("<h1>Halo</h1>\n<p>hi</p>")).toEqual([]);
  });
});

describe("previewDoc", () => {
  const files = { "static/style.css": "body { color: teal; } </style><script>x</script>" };
  it("inlines linked stylesheets from the file tabs, without letting them close the style tag", () => {
    const doc = previewDoc('<head><link rel="stylesheet" href="/static/style.css"></head>', files);
    expect(doc).toBe(
      '<head><base target="_blank"><style>body { color: teal; } <\\/style><script>x</script></style></head>',
    );
  });
  it("leaves a link to a missing file alone", () => {
    const tag = '<link rel="stylesheet" href="/static/other.css">';
    expect(previewDoc(tag, files)).toBe(`<base target="_blank">${tag}`);
  });
  it("keeps links but makes them open a (blocked) new window instead of navigating the frame", () => {
    const doc = previewDoc('<html><head lang="id"><title>x</title></head><a href="/menu">Menu</a></html>', {});
    expect(doc).toBe(
      '<html><head lang="id"><base target="_blank"><title>x</title></head><a href="/menu">Menu</a></html>',
    );
  });
});

describe("previewDoc with a running app", () => {
  it("swaps the blocked-popup base for the link/form interceptor, with the page path safely embedded", () => {
    const doc = previewDoc("<head></head><a href='x'>x</a>", {}, "/a</script>", true);
    expect(doc).not.toContain("<base");
    expect(doc).toContain('("/a\\u003c/script>")');
    expect(doc.match(/<\/script>/g)).toHaveLength(1);
  });
});

describe("isNav", () => {
  const ok = { pyground: "nav", method: "POST", url: "/login", form: [["name", "Budi"]] };
  it("accepts a well-formed navigation", () => expect(isNav(ok)).toBe(true));
  it("rejects anything else", () => {
    expect(isNav(null)).toBe(false);
    expect(isNav({ ...ok, url: "https://evil.test/" })).toBe(false);
    expect(isNav({ ...ok, url: "//evil.test/" })).toBe(false);
    expect(isNav({ ...ok, method: "TRACE" })).toBe(false);
    expect(isNav({ ...ok, form: [["a", 1]] })).toBe(false);
    expect(isNav({ ...ok, form: "a=1" })).toBe(false);
  });
});

describe("requestCalls", () => {
  it("lists the requests the program makes, in order, without the route decorators", () => {
    const code = `@app.get("/buku/<int:id>")\ndef buku(id): ...\nr = client.get("/tamu")\nprint(app.test_client().post('/login', data={}))\nclient.get(f"/buku/{id}")\nd.get("nama")`;
    expect(requestCalls(code)).toEqual([
      { method: "GET", path: "/tamu" },
      { method: "POST", path: "/login" },
      { method: "GET", path: "/buku/" },
    ]);
  });
});

describe("startPath", () => {
  const routes: Route[] = [
    ["/api/menu/<int:id>", ["GET"]],
    ["/api/pesanan", ["POST"]],
  ];
  it("starts at the first page the program asked for with GET, not a later deliberate 404", () => {
    expect(
      startPath(
        [
          { method: "GET", path: "/api/menu/2" },
          { method: "GET", path: "/api/menu/99" },
        ],
        routes,
      ),
    ).toBe("/api/menu/2");
  });
  it("never opens a POST-only route; falls back to a plain GET route, else nowhere", () => {
    expect(startPath([{ method: "POST", path: "/api/pesanan" }], routes)).toBe(null);
    expect(startPath([{ method: "POST", path: "/x" }], [...routes, ["/", ["GET"]]])).toBe("/");
  });
});
