import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { PostDetail } from "src/components/blogandproduct/PostDetail";
import type { PostDetailProps } from "src/libs/postPages";
import { getPostDetailPaths, getPostDetailProps } from "src/libs/postPages";

export const getStaticPaths: GetStaticPaths = () => {
  return getPostDetailPaths("product");
};

export const getStaticProps: GetStaticProps<PostDetailProps> = (context) => {
  return getPostDetailProps("product", context.params?.id as string);
};

const ProductId: NextPage<PostDetailProps> = (props) => {
  return <PostDetail {...props} />;
};

export default ProductId;
