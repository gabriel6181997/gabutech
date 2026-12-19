import * as cheerio from "cheerio";
import { isMicroCMSRequestError } from "microcms-js-sdk";
import type { GetStaticPathsResult, GetStaticPropsResult } from "next";
import { addClassNames } from "src/libs/addClassNames";
import type { PostEndpoint } from "src/libs/microcms";
import { getPost, getPostList, getPostsPage, POSTS_PER_PAGE } from "src/libs/microcms";
import type { Blog, Blogs, TableOfContentsType, Work, Works } from "src/types/types";
import { POST_BASE_PATH } from "src/utils/postPathutil";

const REVALIDATE_SECONDS = 60;

// ---------- 記事の詳細ページ（/blog/[id], /work/[id]） ----------

export type PostDetailProps = {
  post: Blog | Work;
  tableOfContents: TableOfContentsType;
  parsedHtml: string;
};

/** 本文の h2 から目次を作り、表示用のクラスを付けた HTML を返す */
const parsePostContent = (html: string) => {
  const $ = cheerio.load(html);

  const tableOfContents = $("h2")
    .toArray()
    .map((heading: any) => {
      return {
        text: heading.children[0].data ? heading.children[0].data : "",
        id: heading.attribs.id ? heading.attribs.id : "",
        level: heading.name ? heading.name : "",
      };
    });

  return { tableOfContents, parsedHtml: addClassNames($).html() };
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
      props: { post, ...parsePostContent(post.content) },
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
  posts: Blogs | Works;
};

export const getPostListPaths = async (endpoint: PostEndpoint): Promise<GetStaticPathsResult> => {
  const { totalCount } = await getPostList(endpoint, { limit: 0 });
  const pageCount = Math.ceil(totalCount / POSTS_PER_PAGE);
  const paths = [...Array(pageCount)].map((_, i) => {
    return `${POST_BASE_PATH[endpoint]}/page/${i + 1}`;
  });
  return { paths, fallback: "blocking" };
};

export const getPostListProps = async (
  endpoint: PostEndpoint,
  page: number,
): Promise<GetStaticPropsResult<PostListProps>> => {
  const posts = await getPostsPage(endpoint, page);
  return {
    props: { posts },
    revalidate: REVALIDATE_SECONDS,
  };
};
