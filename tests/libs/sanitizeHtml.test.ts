import { sanitizeHtml } from "src/libs/sanitizeHtml";
import { describe, expect, it } from "vitest";

describe("sanitizeHtml", () => {
  describe("危険なものを消す", () => {
    it.each([
      ["onerror", '<img src="x" onerror="alert(1)">'],
      ["onclick", '<p onclick="alert(1)">本文</p>'],
      ["大文字のイベント属性", '<p ONMOUSEOVER="alert(1)">本文</p>'],
      ["script", "<p>本文</p><script>alert(1)</script>"],
      ["svg の onload", '<svg onload="alert(1)"></svg>'],
      ["iframe", '<iframe srcdoc="<script>alert(1)</script>"></iframe>'],
      ["javascript: のリンク", '<a href="javascript:alert(1)">リンク</a>'],
      ["文字参照で隠した javascript: のリンク", '<a href="java&#115;cript:alert(1)">リンク</a>'],
      ["改行を挟んだ javascript: のリンク", '<a href="java\nscript:alert(1)">リンク</a>'],
      ["data: のリンク", '<a href="data:text/html,<script>alert(1)</script>">リンク</a>'],
      ["style の url()", '<p style="background-image:url(javascript:alert(1))">本文</p>'],
      ["フォーム", '<form action="https://example.com"><input onfocus="alert(1)" autofocus></form>'],
    ])("%s を消す", (_, html) => {
      const result = sanitizeHtml(html);

      expect(result).not.toMatch(/alert|script|onerror|<form|<input|<svg|<iframe/i);
    });

    it("消したタグの外にある文章は残す", () => {
      expect(sanitizeHtml('<p onclick="alert(1)">前</p><script>alert(1)</script><p>後</p>')).toBe("<p>前</p><p>後</p>");
      expect(sanitizeHtml('<a href="javascript:alert(1)">リンク</a>')).toBe("<a>リンク</a>");
    });

    it("language-xxx 以外のクラスは消す（サイトの部品に見せかけられないように）", () => {
      expect(sanitizeHtml('<p class="fixed inset-0">本文</p>')).toBe("<p>本文</p>");
      expect(sanitizeHtml('<code class="fixed language-sql">a</code>')).toBe('<code class="language-sql">a</code>');
    });
  });

  describe("style は、色だけを残す", () => {
    it.each(["color:#5d639e", "color:#fff", "color:rgb(93, 99, 158)", "background-color:rgba(255, 255, 255, 0.5)"])(
      "%s を残す",
      (style) => {
        expect(sanitizeHtml(`<p style="${style}">本文</p>`)).toBe(`<p style="${style}">本文</p>`);
      },
    );

    it.each([
      ["画面を覆う指定", "position:fixed;top:0;left:0;width:100%;height:100%;z-index:9999"],
      ["表示を隠す指定", "display:none;opacity:0"],
      ["background-image の url()", "background-image:url(https://example.com/a.png)"],
      ["background の url()", "background:url(https://example.com/a.png)"],
      ["background-color の url()", "background-color:url(https://example.com/a.png)"],
      ["color の url()", "color:url(https://example.com/a.png)"],
      ["色のあとに続けた url()", "color:#fff url(https://example.com/a.png)"],
      ["エスケープで隠した url()", "background-color:\\75rl(https://example.com/a.png)"],
      ["色の名前", "color:red"],
      ["var() と expression()", "color:var(--a);background-color:expression(alert(1))"],
      ["文字揃え", "text-align:center"],
    ])("%s を消す", (_, style) => {
      expect(sanitizeHtml(`<p style="${style}">本文</p>`)).toBe("<p>本文</p>");
    });

    it("許可したものと混ざっていても、許可したものだけを残す", () => {
      expect(
        sanitizeHtml(
          '<span style="color:#444444;position:fixed;background:url(https://example.com/a.png)">文字</span>',
        ),
      ).toBe('<span style="color:#444444">文字</span>');
    });

    it("p・span・strong 以外のタグでは、色の指定も消す", () => {
      expect(sanitizeHtml('<div style="color:#444444">文字</div>')).toBe("<div>文字</div>");
      expect(sanitizeHtml('<h2 style="color:#444444">見出し</h2>')).toBe("<h2>見出し</h2>");
    });
  });

  describe("記事で使う表示を残す", () => {
    it.each([
      ["見出しの id", '<h2 id="h3e6d6ef6ff">はじめに</h2><h3 id="hde2aa76d63">背景</h3>'],
      ["コードブロックの言語", '<pre><code class="language-typescript">const a = 1 &lt; 2;</code></pre>'],
      ["コードブロックのファイル名", '<div data-filename="main.ts"><pre><code>a</code></pre></div>'],
      [
        "表",
        '<table><tbody><tr><th colspan="2" rowspan="1"><p>名前</p></th></tr><tr><td colspan="1" rowspan="1"><p>値</p></td></tr></tbody></table>',
      ],
      ["リスト", "<ul><li>項目<ul><li>入れ子</li></ul></li></ul><ol><li>番号</li></ol>"],
      ["https のリンク", '<a href="https://example.com/?a=1#b" target="_blank" rel="noopener noreferrer">リンク</a>'],
      ["サイト内のリンク", '<a href="/blog/abc">記事</a><a href="#h3e6d6ef6ff">見出し</a>'],
      ["メールのリンク", '<a href="mailto:test@example.com">メール</a>'],
      ["文字の飾り", "<p><strong>太字</strong><em>斜体</em><u>下線</u><s>取り消し線</s></p>"],
      [
        "文字の色",
        '<span style="color:#444444">灰色</span><strong style="color:#5d639e;background-color:#ffffff">青</strong>',
      ],
      ["引用", "<blockquote><p>引用</p></blockquote>"],
    ])("%s", (_, html) => {
      expect(sanitizeHtml(html)).toBe(html);
    });

    it("画像と、その説明", () => {
      const result = sanitizeHtml(
        '<figure><img src="https://images.microcms-assets.io/a.png" alt="図" width="800" height="450"><figcaption>説明</figcaption></figure>',
      );

      expect(result).toMatch(
        /<img src="https:\/\/images\.microcms-assets\.io\/a\.png" alt="図" width="800" height="450"/,
      );
      expect(result).toContain("<figcaption>説明</figcaption>");
    });
  });
});
