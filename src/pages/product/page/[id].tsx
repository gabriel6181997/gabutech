import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandproduct/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListPaths, getPostListProps } from "src/libs/postPages";

export const getStaticPaths: GetStaticPaths = () => {
  return getPostListPaths("product");
};

export const getStaticProps: GetStaticProps<PostListProps> = (context) => {
  return getPostListProps("product", context.params?.id);
};

const ProductPageId: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="product" title="Product" posts={props.posts} />;
};

export default ProductPageId;
