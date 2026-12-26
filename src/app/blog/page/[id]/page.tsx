import { notFound } from "next/navigation";
import { PostList } from "src/components/blogandproduct/PostList";
import { getPostListPage, getPostListPageParams } from "src/libs/postPages";

export const revalidate = 60;

export const generateStaticParams = () => {
  return getPostListPageParams("blogs");
};

type Props = {
  params: Promise<{ id: string }>;
};

const BlogListNumberedPage = async (props: Props) => {
  const { id } = await props.params;
  const posts = await getPostListPage("blogs", id);
  if (!posts) notFound();

  return <PostList endpoint="blogs" title="Blog" posts={posts} />;
};

export default BlogListNumberedPage;
