import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandwork/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListPaths, getPostListProps } from "src/libs/postPages";

export const getStaticPaths: GetStaticPaths = () => {
  return getPostListPaths("blogs");
};

export const getStaticProps: GetStaticProps<PostListProps> = (context) => {
  return getPostListProps("blogs", Number(context.params?.id));
};

const BlogPageId: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="blogs" title="Blog" posts={props.posts} />;
};

export default BlogPageId;
