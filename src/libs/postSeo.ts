import type { Metadata } from "next";
import type { Blog, Product } from "src/types/types";
import { SITE_NAME, TWITTER_HANDLE } from "src/utils/siteutil";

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

/**
 * 記事のページの <head>（タイトル・説明・OGP）の内容を作る。
 * openGraph と twitter は src/app/layout.tsx の内容と合成されず丸ごと置き換わるので、共通の項目もここで指定する
 */
export const createPostMetadata = (params: PostSeoParams): Metadata => {
  return {
    title: `${params.post.title} | ${SITE_NAME}`,
    description: params.description,
    alternates: { canonical: params.url },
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
      publishedTime: params.post.publishedAt,
      modifiedTime: params.post.revisedAt,
      tags: params.post.tags?.map((tag) => {
        return tag.tagName;
      }),
    },
    // サムネイルを大きく見せるカード（Zenn などと同じ形）
    twitter: { card: "summary_large_image", creator: TWITTER_HANDLE, site: TWITTER_HANDLE },
  };
};
