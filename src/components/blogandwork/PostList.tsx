import type { FC } from "react";
import { Card } from "src/components/blogandwork/Card";
import { Pagination } from "src/components/blogandwork/Pagination";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import type { PostEndpoint } from "src/libs/microcms";
import { POSTS_PER_PAGE } from "src/libs/microcms";
import type { PostListProps } from "src/libs/postPages";
import { POST_BASE_PATH } from "src/utils/postPathutil";

type Props = PostListProps & {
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
