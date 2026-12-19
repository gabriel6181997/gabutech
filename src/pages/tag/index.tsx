import type { NextPage } from "next";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { TagButton } from "src/components/shared/TagButton";
import { getTags } from "src/libs/microcms";
import type { Tags } from "src/types/types";
import { getTagPath } from "src/utils/tagutil";

type Props = {
  tags: Tags;
};

export const getStaticProps = async () => {
  const data = await getTags();

  return {
    props: {
      tags: data,
    },
    revalidate: 60,
  };
};

const TagPage: NextPage<Props> = (props) => {
  return (
    <Layout>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        タグ一覧
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-6">
        {props.tags.contents.map((tag) => {
          return <TagButton href={getTagPath(tag.tagName)} title={tag.tagName} key={tag.tagName} />;
        })}
      </ul>
    </Layout>
  );
};

export default TagPage;
