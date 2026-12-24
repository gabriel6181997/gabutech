import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import { Card } from "src/components/blogandproduct/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { getPostsByTag, getTags } from "src/libs/microcms";
import type { Blog, Product } from "src/types/types";

export const getStaticPaths: GetStaticPaths = async () => {
  const tags = await getTags();

  // 文字列ではなく params で渡すと、タグ名に "/" や "#" が入っていても Next.js がエンコードしてくれる
  const paths = tags.contents.map((tag) => {
    return { params: { tagName: tag.tagName } };
  });

  return { paths: paths, fallback: "blocking" };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const tags = await getTags();

  const tag = tags.contents.find((tag) => {
    return context.params?.tagName === tag.tagName;
  });

  if (!tag) {
    return { notFound: true, revalidate: 60 };
  }

  const data = await getPostsByTag(tag.id);

  return {
    props: { data: data, tag: context.params?.tagName },
    revalidate: 60,
  };
};

type Props = {
  data: (Blog | Product)[];
  tag: string;
};

export const tagName: NextPage<Props> = (props) => {
  return (
    <Layout>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        {props.tag}のタグ一覧
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {props.data.length > 0 ? (
          props.data.map((datum, index) => {
            return datum.isProduct ? (
              <Card
                key={index}
                title={datum.title}
                publishedAt={datum.publishedAt}
                revisedAt={datum.revisedAt}
                href={`/product/${datum.id}`}
                image={datum.image.url}
              />
            ) : (
              <Card
                key={index}
                title={datum.title}
                publishedAt={datum.publishedAt}
                revisedAt={datum.revisedAt}
                href={`/blog/${datum.id}`}
                image={datum.image.url}
              />
            );
          })
        ) : (
          <p>該当記事は見つかりませんでした！</p>
        )}
      </ul>
    </Layout>
  );
};

export default tagName;
