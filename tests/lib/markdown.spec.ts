import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderMarkdownBody } from "../../src/lib/markdown";

function render(md: string): string {
  return renderToStaticMarkup(createElement("div", null, renderMarkdownBody(md)));
}

describe("renderMarkdownBody", () => {
  it("renders paragraphs, bold, italic and inline code", () => {
    expect(render("Hello **bold** and *italic* with `code`.")).toBe(
      "<div><p>Hello <strong>bold</strong> and <em>italic</em> with <code>code</code>.</p></div>",
    );
  });

  it("renders headings below h1 (h2/h3/h4)", () => {
    expect(render("# One\n\n## Two\n\n### Three")).toBe(
      "<div><h2>One</h2><h3>Two</h3><h4>Three</h4></div>",
    );
  });

  it("renders bullet and numbered lists", () => {
    expect(render("- a\n- b\n\n1. first\n2. second")).toBe(
      "<div><ul><li>a</li><li>b</li></ul><ol><li>first</li><li>second</li></ol></div>",
    );
  });

  it("renders blockquotes", () => {
    expect(render("> quoted line")).toBe("<div><blockquote>quoted line</blockquote></div>");
  });

  it("renders safe links and strips unsafe schemes", () => {
    const html = render(
      "[site](https://example.com) [bad](javascript:alert(1)) [local](/news)",
    );
    expect(html).toContain('<a href="https://example.com" target="_blank" rel="noopener noreferrer">site</a>');
    expect(html).toContain("<a href=\"/news\">local</a>");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("bad");
  });

  it("renders code fences", () => {
    expect(render("```\nconst x = 1;\n```")).toBe(
      "<div><pre><code>const x = 1;</code></pre></div>",
    );
  });
});
