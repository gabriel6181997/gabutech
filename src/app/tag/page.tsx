import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { TagButton } from "src/components/shared/TagButton";
import { getTags } from "src/libs/microcms";
import { getTagPath } from "src/utils/tagutil";

export const revalidate = 60;

const TagListPage = async () => {
  const tags = await getTags();

  return (
    <Layout>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        タグ一覧
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-6">
        {tags.contents.map((tag) => {
          return <TagButton href={getTagPath(tag.tagName)} title={tag.tagName} key={tag.tagName} />;
        })}
      </ul>
    </Layout>
  );
};

export default TagListPage;
