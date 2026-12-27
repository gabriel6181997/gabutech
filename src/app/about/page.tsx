import Image from "next/image";
import { CareerTimeline } from "src/components/about/CareerTimeline";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { getAbout } from "src/libs/microcms";
import { sanitizeHtml } from "src/libs/sanitizeHtml";

export const revalidate = 60;

const AboutPage = async () => {
  const about = await getAbout();

  return (
    <Layout>
      <Title bigTitle variant="box" className="mb-6 text-3xl md:text-4xl">
        About
      </Title>

      <Image
        src={about.thumbnail.url}
        alt="About"
        width={400}
        height={Math.round((400 * about.thumbnail.height) / about.thumbnail.width)}
        className="mx-auto h-auto"
      />

      <article
        className="my-6"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: sanitizeHtml(about.shortdescription),
        }}
      />

      <Title variant="box" className="text-2xl">
        経歴
      </Title>

      <div className="my-7">
        <CareerTimeline />
      </div>

      <Title variant="box" className="text-2xl">
        スキル
      </Title>
      <article
        className="my-7"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: sanitizeHtml(about.skill),
        }}
      />

      <Title variant="box" className="text-2xl">
        最後に
      </Title>

      <article
        className="mt-7"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: sanitizeHtml(about.conclusion),
        }}
      />
    </Layout>
  );
};

export default AboutPage;
