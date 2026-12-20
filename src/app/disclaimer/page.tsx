import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { toStyledHtml } from "src/libs/addClassNames";
import { getDisclaimer } from "src/libs/microcms";

export const revalidate = 60;

const DisclaimerPage = async () => {
  const data = await getDisclaimer();

  return (
    <Layout>
      <Title bigTitle variant="box" className="text-3xl md:text-4xl">
        免責事項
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

export default DisclaimerPage;
