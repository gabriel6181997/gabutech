import { notFound } from "next/navigation";
import { PostList } from "src/components/blogandproduct/PostList";
import { getPostListPage } from "src/libs/postPages";

export const revalidate = 60;

const BlogListPage = async () => {
  const posts = await getPostListPage("blogs", "1");
  if (!posts) notFound();

  return <PostList endpoint="blogs" title="Blog" posts={posts} />;
};

export default BlogListPage;
