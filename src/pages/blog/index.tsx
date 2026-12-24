import type { GetStaticProps, NextPage } from "next";
import { PostList } from "src/components/blogandproduct/PostList";
import type { PostListProps } from "src/libs/postPages";
import { getPostListProps } from "src/libs/postPages";

export const getStaticProps: GetStaticProps<PostListProps> = () => {
  return getPostListProps("blogs", "1");
};

const Blog: NextPage<PostListProps> = (props) => {
  return <PostList endpoint="blogs" title="Blog" posts={props.posts} />;
};

export default Blog;
