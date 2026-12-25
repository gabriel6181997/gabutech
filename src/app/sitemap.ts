import type { MetadataRoute } from "next";
import { getSitemapPosts } from "src/libs/microcms";
import type { PostEndpoint } from "src/utils/postutil";
import { POST_BASE_PATH } from "src/utils/postutil";
import { SITE_URL } from "src/utils/siteutil";

export const revalidate = 60;

/** 記事以外で、検索結果に出したいページ */
const STATIC_PATHS = ["/", "/about", "/blog", "/product", "/tag", "/privacy", "/disclaimer"];

const getPostEntries = async (endpoint: PostEndpoint): Promise<MetadataRoute.Sitemap> => {
  const posts = await getSitemapPosts(endpoint);
  return posts.map((post) => {
    return {
      url: `${SITE_URL}${POST_BASE_PATH[endpoint]}/${encodeURIComponent(post.id)}`,
      lastModified: post.revisedAt,
    };
  });
};

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const [blogs, products] = await Promise.all([getPostEntries("blogs"), getPostEntries("product")]);
  const staticPages = STATIC_PATHS.map((path) => {
    return { url: `${SITE_URL}${path}` };
  });
  return [...staticPages, ...blogs, ...products];
};

export default sitemap;
