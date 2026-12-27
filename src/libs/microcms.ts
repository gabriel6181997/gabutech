import type { MicroCMSQueries } from "microcms-js-sdk";
import { client } from "src/libs/client";
import { getJstMonthRange } from "src/libs/jstMonth";
import type {
  AboutType,
  Blog,
  Blogs,
  DateInfo,
  DateInfoContent,
  DisclaimerType,
  PostSummaries,
  PostSummary,
  PrivacyType,
  Product,
  Products,
  ProfileCardType,
  SitemapPosts,
  Tags,
  Top,
} from "src/types/types";
import type { PostEndpoint } from "src/utils/postutil";
import { POSTS_PER_PAGE } from "src/utils/postutil";

export type { PostEndpoint } from "src/utils/postutil";

type PostListByEndpoint = { blogs: Blogs; product: Products };
type PostByEndpoint = { blogs: Blog; product: Product };

/** すべて取得したいときの件数。指定しないと、microCMS の既定の10件までしか返らない */
const MAX_CONTENTS = 1000;

// ---------- オブジェクト形式の API ----------

export const getTop = () => {
  return client.get<Top>({ endpoint: "top" });
};

export const getAbout = () => {
  return client.get<AboutType>({ endpoint: "about" });
};

export const getPrivacy = () => {
  return client.get<PrivacyType>({ endpoint: "privacy" });
};

export const getDisclaimer = () => {
  return client.get<DisclaimerType>({ endpoint: "disclaimer" });
};

export const getProfileCard = () => {
  return client.get<ProfileCardType>({ endpoint: "profilecard" });
};

// ---------- タグ ----------

export const getTags = () => {
  return client.get<Tags>({ endpoint: "tags", queries: { limit: MAX_CONTENTS } });
};

// ---------- 記事（ブログ・作品） ----------

export const getPostList = <E extends PostEndpoint>(endpoint: E, queries: MicroCMSQueries = {}) => {
  return client.get<PostListByEndpoint[E]>({ endpoint, queries });
};

export const getPost = <E extends PostEndpoint>(endpoint: E, id: string) => {
  return client.get<PostByEndpoint[E]>({ endpoint, contentId: id });
};

/** 新しい順に limit 件の記事を取得する */
export const getLatestPosts = <E extends PostEndpoint>(endpoint: E, limit: number) => {
  return getPostList(endpoint, { limit, orders: "-publishedAt" });
};

/** 一覧ページの page ページ目（1始まり）の記事を取得する */
export const getPostsPage = <E extends PostEndpoint>(endpoint: E, page: number) => {
  return getPostList(endpoint, { offset: (page - 1) * POSTS_PER_PAGE, limit: POSTS_PER_PAGE });
};

/** 本文は大きく、API Routes からブラウザにもそのまま返るので、カードに出す項目だけを取得する */
const POST_SUMMARY_FIELDS: (keyof PostSummary)[] = ["id", "title", "image", "publishedAt", "revisedAt", "isProduct"];

/** ブログと作品の両方から、同じ条件で、記事のカードに必要な項目だけを取得してまとめる */
const getPostSummaries = async (conditions: Pick<MicroCMSQueries, "filters" | "q">): Promise<PostSummary[]> => {
  const queries = { ...conditions, limit: MAX_CONTENTS, fields: POST_SUMMARY_FIELDS.join(",") };
  const [blogs, products] = await Promise.all([
    client.get<PostSummaries>({ endpoint: "blogs", queries }),
    client.get<PostSummaries>({ endpoint: "product", queries }),
  ]);
  return [...blogs.contents, ...products.contents];
};

export const getPostsByTag = (tagId: string) => {
  return getPostSummaries({ filters: `tags[contains]${tagId}` });
};

/** publishedMonth は "2026-12" の形式。日本時間でその月に公開された記事を返す */
export const getPostsByMonth = (publishedMonth: string) => {
  const { start, end } = getJstMonthRange(publishedMonth);
  // microCMS の greater_than は「より後」なので、月の始まりちょうどの記事も含めるために 1ms 前を渡す
  const justBeforeStart = new Date(Date.parse(start) - 1).toISOString();
  return getPostSummaries({
    filters: `publishedAt[greater_than]${justBeforeStart}[and]publishedAt[less_than]${end}`,
  });
};

export const searchPosts = (keyword: string) => {
  return getPostSummaries({ q: keyword });
};

/** アーカイブ用に、全記事の公開日だけを取得する */
export const getPostDates = async (): Promise<DateInfoContent[]> => {
  const queries = { limit: MAX_CONTENTS, fields: "id,publishedAt" };
  const [blogs, products] = await Promise.all([
    client.get<DateInfo>({ endpoint: "blogs", queries }),
    client.get<DateInfo>({ endpoint: "product", queries }),
  ]);
  return [...blogs.contents, ...products.contents];
};

/** サイトマップ用に、全記事の id と更新日だけを取得する */
export const getSitemapPosts = async (endpoint: PostEndpoint) => {
  const data = await client.get<SitemapPosts>({ endpoint, queries: { limit: MAX_CONTENTS, fields: "id,revisedAt" } });
  return data.contents;
};
