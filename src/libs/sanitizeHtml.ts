import sanitize from "sanitize-html";

// microCMS のリッチエディタで使うものだけを残し、ここにないタグと属性は消す。
// 記事で新しい種類の表示（動画の埋め込みなど）を使うときは、必要なものだけをここに足す
const OPTIONS: sanitize.IOptions = {
  allowedTags: [
    ...["h1", "h2", "h3", "h4", "h5", "p", "br", "hr", "div", "span", "blockquote"],
    ...["strong", "em", "u", "s", "a", "code", "pre"],
    ...["ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td"],
    ...["figure", "figcaption", "img"],
  ],
  allowedAttributes: {
    // 目次のリンク先になる
    h1: ["id"],
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    h5: ["id"],
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
    // コードブロックのファイル名
    div: ["data-filename"],
    p: ["style"],
    span: ["style"],
    strong: ["style"],
  },
  // コードの色分けに使う言語名だけを残す
  allowedClasses: { code: ["language-*"] },
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s,.%]+\)$/i],
      "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s,.%]+\)$/i],
      "text-align": [/^(left|center|right)$/],
    },
  },
  allowedSchemes: ["https", "http", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
};

/**
 * microCMS の HTML から、スクリプトなどの危険なタグ・属性・URL を取り除く。
 * microCMS のアカウントや API キーが漏れて本文を書き換えられても、読者のブラウザでコードが動かないようにする。
 * dangerouslySetInnerHTML に渡す HTML は、必ずここを通すこと
 */
export const sanitizeHtml = (html: string) => {
  return sanitize(html, OPTIONS);
};
