import { notFound } from "next/navigation";
import { Card } from "src/components/blogandproduct/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { getPostsByTag, getTags } from "src/libs/microcms";
import { decodeTagParam } from "src/utils/tagutil";

export const revalidate = 60;

export const generateStaticParams = async () => {
  const tags = await getTags();

  // タグ名に "/" や "#" が入っていても、Next.js がエンコードしてくれる
  return tags.contents.map((tag) => {
    return { tagName: tag.tagName };
  });
};

type Props = {
  params: Promise<{ tagName: string }>;
};

const TagPage = async (props: Props) => {
  const params = await props.params;
  const tagName = decodeTagParam(params.tagName);

  const tags = await getTags();
  const tag = tags.contents.find((tag) => {
    return tag.tagName === tagName;
  });
  if (!tag) notFound();

  const posts = await getPostsByTag(tag.id);

  return (
    <Layout>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        {tag.tagName}のタグ一覧
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {posts.length > 0 ? (
          posts.map((post, index) => {
            return post.isProduct ? (
              <Card
                key={index}
                title={post.title}
                publishedAt={post.publishedAt}
                revisedAt={post.revisedAt}
                href={`/product/${post.id}`}
                image={post.image.url}
              />
            ) : (
              <Card
                key={index}
                title={post.title}
                publishedAt={post.publishedAt}
                revisedAt={post.revisedAt}
                href={`/blog/${post.id}`}
                image={post.image.url}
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

export default TagPage;
