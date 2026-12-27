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

  it("危険な HTML を消してから、表示用のクラスを付ける", () => {
    const $ = render('<p onclick="alert(1)">本文<img src="x" onerror="alert(1)"></p><script>alert(1)</script>');

    expect($.html()).not.toMatch(/alert|<script|onerror|onclick/);
    expect($("p").text()).toBe("本文");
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

  it("microCMS が指定した言語で色分けする", () => {
    // 記事で実際に使った SQL。自動判定だと別の言語と見なされ、select に色が付かなかった
    const sql = "-- get_author.sql\nselect u.id, count(p.id)::int as post_count\nfrom users u\nwhere u.id = :id::int";
    const $ = render(`<pre><code class="language-sql">${sql}</code></pre>`);

    expect($("pre code .hljs-keyword").first().text()).toBe("select");
    expect($("pre code").hasClass("language-sql")).toBe(true);
  });

  it("知らない言語が指定されたときは、自動判定で色分けする", () => {
    const $ = render('<pre><code class="language-unknownlang">const answer = 42;</code></pre>');

    expect($("pre code span[class^='hljs-']").length).toBeGreaterThan(0);
    expect($("pre code").text()).toBe("const answer = 42;");
  });

  it("コードブロックの背景を濃い色にする", () => {
    const $ = render("<pre><code>const answer = 42;</code></pre>");

    expect($("pre").hasClass("bg-blue-100")).toBe(false);
    expect($("pre").hasClass("bg-[#1e2433]")).toBe(true);
  });

  it("インラインコードに背景と等幅フォントを付ける", () => {
    const $ = render("<p><code>tsconfig.json</code>に登録します。</p><pre><code>const a = 1;</code></pre>");

    expect($("p code").hasClass("font-mono")).toBe(true);
    expect($("p code").hasClass("bg-[rgba(33,90,160,0.07)]")).toBe(true);
  });

  it("コードブロックの中の code には、インラインコードのクラスを付けない", () => {
    const $ = render("<pre><code>const a = 1;</code></pre>");

    expect($("pre code").hasClass("bg-[rgba(33,90,160,0.07)]")).toBe(false);
  });

  it("リンクを青色と下線で表示する", () => {
    const $ = render('<p><a href="https://example.com">Reylo</a></p>');

    expect($("a").hasClass("text-[#0f83fd]")).toBe(true);
    expect($("a").hasClass("underline")).toBe(true);
    expect($("a").attr("href")).toBe("https://example.com");
  });

  describe("リスト", () => {
    it("番号付きリストに番号を表示する", () => {
      const $ = render("<ol><li>React</li><li>OWASP</li></ol>");

      expect($("ol").hasClass("list-decimal")).toBe(true);
      expect($("ol").hasClass("pl-8")).toBe(true);
    });

    it("箇条書きを点線の枠で囲む", () => {
      const $ = render("<ul><li>項目</li></ul>");

      expect($("ul").hasClass("border-dashed")).toBe(true);
      expect($("ul").hasClass("list-disc")).toBe(true);
    });

    it("入れ子の箇条書きには枠を付けない", () => {
      const $ = render("<ul><li>読者が今日できること<ul><li>HTML</li></ul></li></ul>");

      expect($("body > ul").hasClass("border-dashed")).toBe(true);
      expect($("li ul").hasClass("border-dashed")).toBe(false);
      expect($("li ul").hasClass("bg-blue-50")).toBe(false);
      expect($("li ul").hasClass("list-[circle]")).toBe(true);
    });

    it("入れ子の番号付きリストにも番号を表示する", () => {
      const $ = render("<ul><li>手順<ol><li>一つ目</li></ol></li></ul>");

      expect($("li ol").hasClass("list-decimal")).toBe(true);
      expect($("li ol").hasClass("border-dashed")).toBe(false);
    });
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
