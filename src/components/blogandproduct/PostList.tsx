import type { FC } from "react";
import { Card } from "src/components/blogandproduct/Card";
import { Pagination } from "src/components/blogandproduct/Pagination";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import type { Blogs, Products } from "src/types/types";
import type { PostEndpoint } from "src/utils/postutil";
import { POSTS_PER_PAGE } from "src/utils/postutil";
import { POST_BASE_PATH } from "src/utils/postutil";

type Props = {
  posts: Blogs | Products;
  endpoint: PostEndpoint;
  title: string;
};

export const PostList: FC<Props> = (props) => {
  const basePath = POST_BASE_PATH[props.endpoint];

  return (
    <Layout>
      <Title bigTitle variant="box" className="text-3xl md:text-4xl">
        {props.title}
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {props.posts.contents.map((post) => {
          return (
            <Card
              key={post.id}
              href={`${basePath}/${post.id}`}
              image={post.image.url}
              title={post.title}
              publishedAt={post.publishedAt}
              revisedAt={post.revisedAt}
            />
          );
        })}
      </ul>

      {props.posts.totalCount > POSTS_PER_PAGE ? (
        <div className="mt-16">
          <Pagination totalCount={props.posts.totalCount} basePath={basePath} />
        </div>
      ) : null}
    </Layout>
  );
};
