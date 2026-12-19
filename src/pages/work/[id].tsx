import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { PostDetail } from "src/components/blogandwork/PostDetail";
import type { PostDetailProps } from "src/libs/postPages";
import { getPostDetailPaths, getPostDetailProps } from "src/libs/postPages";

export const getStaticPaths: GetStaticPaths = () => {
  return getPostDetailPaths("works");
};

export const getStaticProps: GetStaticProps<PostDetailProps> = (context) => {
  return getPostDetailProps("works", context.params?.id as string);
};

const WorkId: NextPage<PostDetailProps> = (props) => {
  return <PostDetail {...props} />;
};

export default WorkId;
