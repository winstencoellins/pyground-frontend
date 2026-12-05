import { describe, expect, it } from "bun:test";
import { webDoc } from "./grade";

describe("webDoc", () => {
  it("inlines style.css only where the page links it", () => {
    const html = '<head><link rel="stylesheet" href="style.css"></head><p>hi</p>';
    expect(webDoc(html, "p { color: red; }")).toBe("<head><style>p { color: red; }</style></head><p>hi</p>");
    expect(webDoc("<p>hi</p>", "p { color: red; }")).toBe("<p>hi</p>");
    expect(webDoc("<link href='./style.css' rel=stylesheet>", "a{}")).toBe("<style>a{}</style>");
  });

  it("keeps the stylesheet from closing its <style> early", () => {
    expect(webDoc('<link rel="stylesheet" href="style.css">', "</style><script>x</script>")).toBe(
      "<style><\\/style><script>x</script></style>",
    );
  });
});
