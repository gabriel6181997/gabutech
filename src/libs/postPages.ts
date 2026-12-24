import * as cheerio from "cheerio";
import { isMicroCMSRequestError } from "microcms-js-sdk";
import type { GetStaticPathsResult, GetStaticPropsResult } from "next";
import { addClassNames } from "src/libs/addClassNames";
import { getPost, getPostList, getPostsPage } from "src/libs/microcms";
import type { Blog, Blogs, Product, Products, TableOfContentsType } from "src/types/types";
import type { PostEndpoint } from "src/utils/postutil";
import { POST_BASE_PATH, POSTS_PER_PAGE } from "src/utils/postutil";
import { SITE_DESCRIPTION, SITE_URL } from "src/utils/siteutil";

const REVALIDATE_SECONDS = 60;

/** Slack や X のカードで説明文として表示する最大の文字数 */
const DESCRIPTION_MAX_LENGTH = 120;

// ---------- 記事の詳細ページ（/blog/[id], /product/[id]） ----------

export type PostDetailProps = {
  post: Blog | Product;
  tableOfContents: TableOfContentsType;
  parsedHtml: string;
  /** 記事の絶対 URL（OGP 用） */
  url: string;
  /** 本文の冒頭から作った説明文（OGP 用） */
  description: string;
};

/** 本文の h2 から目次を作り、表示用のクラスを付けた HTML を返す */
const parsePostContent = (html: string) => {
  const $ = cheerio.load(html);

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

export const getPostDetailPaths = async (endpoint: PostEndpoint): Promise<GetStaticPathsResult> => {
  const data = await getPostList(endpoint, { fields: "id" });
  const paths = data.contents.map((content) => {
    return `${POST_BASE_PATH[endpoint]}/${content.id}`;
  });
  return { paths, fallback: "blocking" };
};

export const getPostDetailProps = async (
  endpoint: PostEndpoint,
  id: string,
): Promise<GetStaticPropsResult<PostDetailProps>> => {
  try {
    const post = await getPost(endpoint, id);
    return {
      props: {
        post,
        url: `${SITE_URL}${POST_BASE_PATH[endpoint]}/${encodeURIComponent(post.id)}`,
        ...parsePostContent(post.content ?? ""),
      },
      revalidate: REVALIDATE_SECONDS,
    };
  } catch (e) {
    // 存在しない記事は 404 にする（それ以外のエラーはそのまま投げる）
    if (isMicroCMSRequestError(e) && e.status === 404) {
      return { notFound: true, revalidate: REVALIDATE_SECONDS };
    }
    throw e;
  }
};

// ---------- 記事の一覧ページ（/blog, /blog/page/[id] など） ----------

export type PostListProps = {
  posts: Blogs | Products;
};

export const getPostListPaths = async (endpoint: PostEndpoint): Promise<GetStaticPathsResult> => {
  const { totalCount } = await getPostList(endpoint, { limit: 0 });
  const pageCount = Math.ceil(totalCount / POSTS_PER_PAGE);
  const paths = [...Array(pageCount)].map((_, i) => {
    return `${POST_BASE_PATH[endpoint]}/page/${i + 1}`;
  });
  return { paths, fallback: "blocking" };
};

/** URL のページ番号（"1" や "2"）を数値にする。正しいページ番号でなければ null を返す */
const parsePageNumber = (pageParam: string | string[] | undefined) => {
  // "0" "01" "1.5" "abc" などは、同じ内容のページが複数できたり microCMS がエラーを返したりするので受け付けない
  if (typeof pageParam !== "string" || !/^[1-9]\d*$/.test(pageParam)) {
    return null;
  }
  return Number(pageParam);
};

export const getPostListProps = async (
  endpoint: PostEndpoint,
  pageParam: string | string[] | undefined,
): Promise<GetStaticPropsResult<PostListProps>> => {
  const page = parsePageNumber(pageParam);
  if (page === null) {
    return { notFound: true, revalidate: REVALIDATE_SECONDS };
  }

  const posts = await getPostsPage(endpoint, page);

  // 記事がない範囲のページは 404 にする（記事が0件でも1ページ目は空の一覧として表示する）
  const pageCount = Math.max(1, Math.ceil(posts.totalCount / POSTS_PER_PAGE));
  if (page > pageCount) {
    return { notFound: true, revalidate: REVALIDATE_SECONDS };
  }

  return {
    props: { posts },
    revalidate: REVALIDATE_SECONDS,
  };
};
