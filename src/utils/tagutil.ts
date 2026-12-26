// ブラウザ側からも読み込むので、microCMS のクライアント（API キー）に依存させないこと

/**
 * タグごとの記事一覧ページの URL を返す。
 * タグ名に "/" "#" "?" などが入っても壊れないように、エンコードする。
 */
export const getTagPath = (tagName: string) => {
  return `/tag/${encodeURIComponent(tagName)}`;
};

/** タグページの params のタグ名を、元のタグ名に戻す。App Router の params は、URL のエンコードされたままの値で渡される */
export const decodeTagParam = (param: string) => {
  try {
    return decodeURIComponent(param);
  } catch {
    // "/tag/%" のような壊れた URL。どのタグとも一致しないので 404 になる
    return param;
  }
};
