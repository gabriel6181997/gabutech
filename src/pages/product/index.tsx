import type { GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandproduct/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListProps } from "src/libs/postPages";

export const getStaticProps: GetStaticProps<PostListProps> = () => {
  return getPostListProps("product", "1");
};

const Product: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="product" title="Product" posts={props.posts} />;
};

export default Product;
