import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostDetail } from "src/components/blogandproduct/PostDetail";
import { getPostDetail, getPostDetailParams } from "src/libs/postPages";
import { createPostMetadata } from "src/libs/postSeo";

export const revalidate = 60;

export const generateStaticParams = () => {
  return getPostDetailParams("blogs");
};

type Props = {
  params: Promise<{ id: string }>;
};

export const generateMetadata = async (props: Props): Promise<Metadata> => {
  const { id } = await props.params;
  const detail = await getPostDetail("blogs", id);
  // 記事がないときは、サイト共通の内容（src/app/layout.tsx）のままにする
  return detail ? createPostMetadata(detail) : {};
};

const BlogDetailPage = async (props: Props) => {
  const { id } = await props.params;
  const detail = await getPostDetail("blogs", id);
  if (!detail) notFound();

  return <PostDetail post={detail.post} tableOfContents={detail.tableOfContents} parsedHtml={detail.parsedHtml} />;
};

export default BlogDetailPage;
