// ブラウザ側からも読み込むので、microCMS のクライアント（API キー）に依存させないこと

/**
 * タグごとの記事一覧ページの URL を返す。
 * タグ名に "/" "#" "?" などが入っても壊れないように、エンコードする。
 */
export const getTagPath = (tagName: string) => {
  return `/tag/${encodeURIComponent(tagName)}`;
};
