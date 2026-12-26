import { notFound } from "next/navigation";
import { PostList } from "src/components/blogandproduct/PostList";
import { getPostListPage } from "src/libs/postPages";

export const revalidate = 60;

const ProductListPage = async () => {
  const posts = await getPostListPage("product", "1");
  if (!posts) notFound();

  return <PostList endpoint="product" title="Product" posts={posts} />;
};

export default ProductListPage;
