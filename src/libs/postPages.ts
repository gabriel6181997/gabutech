import * as cheerio from "cheerio";
import { isMicroCMSRequestError } from "microcms-js-sdk";
import { cache } from "react";
import { addClassNames } from "src/libs/addClassNames";
import { getPost, getPostList, getPostsPage } from "src/libs/microcms";
import { sanitizeHtml } from "src/libs/sanitizeHtml";
import type { Blog, Blogs, Product, Products, TableOfContentsType } from "src/types/types";
import type { PostEndpoint } from "src/utils/postutil";
import { POST_BASE_PATH, POSTS_PER_PAGE } from "src/utils/postutil";
import { SITE_DESCRIPTION, SITE_URL } from "src/utils/siteutil";

/** Slack や X のカードで説明文として表示する最大の文字数 */
const DESCRIPTION_MAX_LENGTH = 120;

// ---------- 記事の詳細ページ（/blog/[id], /product/[id]） ----------

export type PostDetailData = {
  post: Blog | Product;
  tableOfContents: TableOfContentsType;
  parsedHtml: string;
  /** 記事の絶対 URL（OGP 用） */
  url: string;
  /** 本文の冒頭から作った説明文（OGP 用） */
  description: string;
};

/** 本文を無害化してから、h2 で目次を作り、表示用のクラスを付けた HTML を返す */
const parsePostContent = (html: string) => {
  const $ = cheerio.load(sanitizeHtml(html));

  const tableOfContents = $("h2")
    .toArray()
    .map((heading) => {
      return {
        // <strong> などで囲まれていても、中が空でも、見出しの文字をすべて取り出す
        text: $(heading).text(),
        id: $(heading).attr("id") ?? "",
        level: heading.name,
      };
    });

  // 見出しや表のセルの文字を入れないよう、本文の直下の段落だけを使う
  const text = $("body > p")
    .toArray()
    .map((paragraph) => {
      return $(paragraph).text();
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    text.length > DESCRIPTION_MAX_LENGTH ? `${text.slice(0, DESCRIPTION_MAX_LENGTH)}…` : text || SITE_DESCRIPTION;

  return { tableOfContents, description, parsedHtml: addClassNames($).html() };
};

/** ビルド時に作る記事ページの params */
export const getPostDetailParams = async (endpoint: PostEndpoint) => {
  const data = await getPostList(endpoint, { fields: "id" });
  return data.contents.map((content) => {
    return { id: content.id };
  });
};

// id は microCMS の URL にそのまま入るので、"../tags" や "abc?fields=id" を渡すと、別の API や条件で問い合わせてしまう。
// microCMS の記事の id に使える文字だけを受け付ける
const POST_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * 記事のページに必要なデータを返す。存在しない記事や、記事の id として正しくない値なら null を返す。
 * <head> と本文の両方から呼ぶので、cache で1回の表示につき1度だけ処理する
 */
export const getPostDetail = cache(async (endpoint: PostEndpoint, id: string): Promise<PostDetailData | null> => {
  if (!POST_ID_PATTERN.test(id)) return null;

  try {
    const post = await getPost(endpoint, id);
    return {
      post,
      url: `${SITE_URL}${POST_BASE_PATH[endpoint]}/${encodeURIComponent(post.id)}`,
      ...parsePostContent(post.content ?? ""),
    };
  } catch (e) {
    // 404 以外のエラーはそのまま投げる
    if (isMicroCMSRequestError(e) && e.status === 404) {
      return null;
    }
    throw e;
  }
});

// ---------- 記事の一覧ページ（/blog, /blog/page/[id] など） ----------

/** ビルド時に作る一覧ページ（/blog/page/[id] など）の params */
export const getPostListPageParams = async (endpoint: PostEndpoint) => {
  const { totalCount } = await getPostList(endpoint, { limit: 0 });
  const pageCount = Math.ceil(totalCount / POSTS_PER_PAGE);
  return [...Array(pageCount)].map((_, i) => {
    return { id: String(i + 1) };
  });
};

/** URL のページ番号（"1" や "2"）を数値にする。正しいページ番号でなければ null を返す */
const parsePageNumber = (pageParam: string) => {
  // "0" "01" "1.5" "abc" などは、同じ内容のページが複数できたり microCMS がエラーを返したりするので受け付けない
  if (!/^[1-9]\d*$/.test(pageParam)) {
    return null;
  }
  return Number(pageParam);
};

/** URL のページ番号のページに出す記事を返す。存在しないページなら null を返す */
export const getPostListPage = async (endpoint: PostEndpoint, pageParam: string): Promise<Blogs | Products | null> => {
  const page = parsePageNumber(pageParam);
  if (page === null) return null;

  const posts = await getPostsPage(endpoint, page);

  // 記事が0件でも、1ページ目は空の一覧として表示する
  const pageCount = Math.max(1, Math.ceil(posts.totalCount / POSTS_PER_PAGE));
  return page > pageCount ? null : posts;
};
