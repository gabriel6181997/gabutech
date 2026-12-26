import { notFound } from "next/navigation";
import { PostList } from "src/components/blogandproduct/PostList";
import { getPostListPage, getPostListPageParams } from "src/libs/postPages";

export const revalidate = 60;

export const generateStaticParams = () => {
  return getPostListPageParams("product");
};

type Props = {
  params: Promise<{ id: string }>;
};

const ProductListNumberedPage = async (props: Props) => {
  const { id } = await props.params;
  const posts = await getPostListPage("product", id);
  if (!posts) notFound();

  return <PostList endpoint="product" title="Product" posts={posts} />;
};

export default ProductListNumberedPage;
