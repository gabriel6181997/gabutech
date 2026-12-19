import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { Card } from "src/components/blogandwork/Card";
import { Pagination } from "src/components/blogandwork/Pagination";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { getPostList, getPostsPage, POSTS_PER_PAGE } from "src/libs/microcms";
import type { Blogs } from "src/types/types";

type Props = {
  blogs: Blogs;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const data = await getPostList("blogs", { limit: 0 });

  const range = (start: number, end: number) => {
    return [...Array(end - start + 1)].map((_, i) => {
      return start + i;
    });
  };

  const paths = range(1, Math.ceil(data.totalCount / POSTS_PER_PAGE)).map((repo) => {
    return `/blog/page/${repo}`;
  });

  return { paths, fallback: "blocking" };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const id = context.params?.id;
  const numberId = Number(id);

  const data = await getPostsPage("blogs", numberId);

  return {
    props: {
      blogs: data,
    },
    revalidate: 60,
  };
};

const BlogPageId: NextPage<Props> = (props) => {
  return (
    <Layout>
      <Title bigTitle variant="box" className="text-3xl md:text-4xl">
        Blog
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {props.blogs.contents.map((blog) => {
          return (
            <Card
              key={blog.title}
              href={`/blog/${blog.id}`}
              image={blog.image.url}
              title={blog.title}
              publishedAt={blog.publishedAt}
              revisedAt={blog.revisedAt}
            />
          );
        })}
      </ul>

      <div className="mt-16">
        <Pagination totalCount={props.blogs.totalCount} />
      </div>
    </Layout>
  );
};

export default BlogPageId;
