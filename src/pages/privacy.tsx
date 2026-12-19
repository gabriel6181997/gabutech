import * as cheerio from "cheerio";
import type { GetStaticProps, NextPage } from "next";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { addClassNames } from "src/libs/addClassNames";
import { getPrivacy } from "src/libs/microcms";

type Props = {
  parsedHtml: HTMLElement;
};

export const getStaticProps: GetStaticProps = async () => {
  const data = await getPrivacy();

  const privacyContent = data.content;
  const $ = cheerio.load(privacyContent);
  const classNamesAddedHtml = addClassNames($);

  return {
    props: {
      parsedHtml: classNamesAddedHtml.html(),
    },
    revalidate: 60,
  };
};

const Privacy: NextPage<Props> = (props) => {
  return (
    <Layout>
      <Title bigTitle variant="box" className="text-3xl md:text-4xl">
        プライバシーポリシー
      </Title>
      <article
        className="mt-8"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: `${props.parsedHtml}`,
        }}
      />
    </Layout>
  );
};

export default Privacy;
