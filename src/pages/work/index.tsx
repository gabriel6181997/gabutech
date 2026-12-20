import type { GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandwork/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListProps } from "src/libs/postPages";

export const getStaticProps: GetStaticProps<PostListProps> = () => {
  return getPostListProps("works", "1");
};

const Work: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="works" title="Work" posts={props.posts} />;
};

export default Work;
