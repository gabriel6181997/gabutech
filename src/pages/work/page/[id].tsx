import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandwork/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListPaths, getPostListProps } from "src/libs/postPages";

export const getStaticPaths: GetStaticPaths = () => {
  return getPostListPaths("works");
};

export const getStaticProps: GetStaticProps<PostListProps> = (context) => {
  return getPostListProps("works", Number(context.params?.id));
};

const WorkPageId: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="works" title="Work" posts={props.posts} />;
};

export default WorkPageId;
