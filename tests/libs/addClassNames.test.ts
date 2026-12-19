import * as cheerio from "cheerio";
import { toStyledHtml } from "src/libs/addClassNames";
import { describe, expect, it } from "vitest";

const render = (html: string) => {
  return cheerio.load(toStyledHtml(html));
};

describe("toStyledHtml", () => {
  it("見出しと段落に表示用のクラスを付ける", () => {
    const $ = render("<h2>見出し2</h2><h3>見出し3</h3><p>本文</p>");

    expect($("h2").hasClass("border-l-4")).toBe(true);
    expect($("h3").hasClass("border-b-2")).toBe(true);
    expect($("p").hasClass("mb-4")).toBe(true);
  });

  it("元の属性とテキストを残す", () => {
    const $ = render('<h2 id="intro">はじめに</h2>');

    expect($("h2").attr("id")).toBe("intro");
    expect($("h2").text()).toBe("はじめに");
  });

  it("コードブロックをシンタックスハイライトする", () => {
    const $ = render("<pre><code>const answer = 42;</code></pre>");

    expect($("pre").hasClass("hljs")).toBe(true);
    expect($("pre code").hasClass("block")).toBe(true);
    expect($("pre code span[class^='hljs-']").length).toBeGreaterThan(0);
    expect($("pre code").text()).toBe("const answer = 42;");
  });
});
