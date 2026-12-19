import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { toStyledHtml } from "src/libs/addClassNames";
import { getPrivacy } from "src/libs/microcms";

export const revalidate = 60;

const PrivacyPage = async () => {
  const data = await getPrivacy();

  return (
    <Layout>
      <Title bigTitle variant="box" className="text-3xl md:text-4xl">
        プライバシーポリシー
      </Title>
      <article
        className="mt-8"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: toStyledHtml(data.content),
        }}
      />
    </Layout>
  );
};

export default PrivacyPage;
