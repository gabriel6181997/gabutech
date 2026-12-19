import Image from "next/image";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { getAbout } from "src/libs/microcms";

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
          __html: `${about.shortdescription}`,
        }}
      />

      <Title variant="box" className="text-2xl">
        経歴
      </Title>

      <ul className="my-7 space-y-6">
        {about.history.map((history) => {
          return (
            <li className="flex items-center" key={history.title}>
              <p className="mr-4 box-border block rounded-xl bg-blue-200 p-2 text-center text-sm font-bold md:mr-8">
                {/* 月があるときだけ「年.月」にする（「現在」の経歴は月が空なので年だけになる） */}
                {history.month ? `${history.year}.${history.month}` : history.year}
              </p>
              <div className="rounded-[10px] bg-blue-200 p-2">
                <p className="font-bold">{history.title}</p>
                <p className="mt-2 text-sm">{history.description}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <Title variant="box" className="text-2xl">
        スキル
      </Title>
      <article
        className="my-7"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: `${about.skill}`,
        }}
      />

      <Title variant="box" className="text-2xl">
        最後に
      </Title>

      <article
        className="mt-7"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: `${about.conclusion}`,
        }}
      />
    </Layout>
  );
};

export default AboutPage;
