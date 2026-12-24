import type { NextSeoProps } from "next-seo/pages";
import type { Blog, Product } from "src/types/types";
import { SITE_NAME } from "src/utils/siteutil";

/** Slack や X が推奨する OGP 画像の大きさ（1.91:1） */
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** microCMS の画像 API で、サムネイルを OGP 画像の大きさに切り抜いた URL を返す */
export const toOgImageUrl = (imageUrl: string) => {
  const url = new URL(imageUrl);
  url.searchParams.set("w", String(OG_IMAGE_WIDTH));
  url.searchParams.set("h", String(OG_IMAGE_HEIGHT));
  url.searchParams.set("fit", "crop");
  return url.toString();
};

type PostSeoParams = {
  post: Blog | Product;
  url: string;
  description: string;
};

/** 記事のページの <head>（タイトル・説明・OGP）の内容を作る */
export const createPostSeo = (params: PostSeoParams): NextSeoProps => {
  return {
    title: `${params.post.title} | ${SITE_NAME}`,
    description: params.description,
    canonical: params.url,
    openGraph: {
      type: "article",
      url: params.url,
      title: params.post.title,
      description: params.description,
      siteName: SITE_NAME,
      images: [
        {
          url: toOgImageUrl(params.post.image.url),
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: params.post.title,
        },
      ],
      article: {
        publishedTime: params.post.publishedAt,
        modifiedTime: params.post.revisedAt,
        tags: params.post.tags?.map((tag) => {
          return tag.tagName;
        }),
      },
    },
    // サムネイルを大きく見せるカード（Zenn などと同じ形）
    twitter: { cardType: "summary_large_image" },
  };
};
