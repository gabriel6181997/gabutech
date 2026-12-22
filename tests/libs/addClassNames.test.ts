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

  describe("テーブル", () => {
    // microCMS のリッチエディタは、セルの中身を <p> で囲んだ HTML を返す
    const TABLE_HTML =
      '<table><tbody><tr><th colspan="1" rowspan="1"><p>ツール名</p></th></tr>' +
      '<tr><td colspan="1" rowspan="1"><p>Diri</p></td></tr></tbody></table>';

    it("見出しのセルと通常のセルに枠線を付ける", () => {
      const $ = render(TABLE_HTML);

      expect($("th").hasClass("border")).toBe(true);
      expect($("td").hasClass("border")).toBe(true);
      expect($("th").hasClass("bg-blue-50")).toBe(true);
    });

    it("セルの中の段落には下の余白を付けない", () => {
      const $ = render(TABLE_HTML);

      expect($("th p").hasClass("mb-4")).toBe(false);
      expect($("td p").hasClass("mb-4")).toBe(false);
    });

    it("スマホで横にスクロールできるよう、テーブルを囲む", () => {
      const $ = render(TABLE_HTML);

      expect($("table").parent().hasClass("overflow-x-auto")).toBe(true);
      expect($("td").text()).toBe("Diri");
    });

    it("テーブルの外の段落には、これまでどおり下の余白を付ける", () => {
      const $ = render(`<p>本文</p>${TABLE_HTML}`);

      expect($("body > p").hasClass("mb-4")).toBe(true);
    });
  });
});
