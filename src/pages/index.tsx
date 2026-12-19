import type { GetStaticProps, NextPage } from "next";
import Image from "next/image";
import Link from "next/link";
import { Card } from "src/components/blogandwork/Card";
import { GitHubSvg } from "src/components/icons/svg/GitHubSvg";
import { LinkedInSvg } from "src/components/icons/svg/LinkedInSvg";
import { ButtonNavigation } from "src/components/layouts/ButtonNavigation";
import { Footer } from "src/components/layouts/Footer";
import { Header } from "src/components/layouts/Header";
import { Title } from "src/components/layouts/Title";
import { MoreButton } from "src/components/shared/MoreButton";
import { client } from "src/libs/client";
import type { Blogs, Top, Works } from "src/types/types";

export const getStaticProps: GetStaticProps = async () => {
  const data: Top = await client.get({ endpoint: "top" });

  const blogData: Blogs = await client.get({ endpoint: `blogs?limit=3&orders=-publishedAt` });

  const workData: Works = await client.get({ endpoint: `works?limit=3&orders=-publishedAt` });

  return {
    props: {
      top: data,
      blogData: blogData,
      workData: workData,
    },
    revalidate: 60,
  };
};

type Props = {
  top: Top;
  blogData: Blogs;
  workData: Works;
};

const Home: NextPage<Props> = (props) => {
  return (
    <>
      <Header />
      <main className="mx-auto mt-10 md:mt-[60px]">
        <div className="container mx-auto block items-center md:flex md:flex-row-reverse md:justify-center lg:justify-around">
          <Image src={props.top.firstviewimage.url} alt="firstview" width={550} height={550} />
          <div className="mt-5 md:mt-0 md:mr-5 lg:mr-0">
            <p className="pb-2 text-3xl font-bold sm:text-4xl lg:text-5xl">ガブリエル</p>
            <p className="mb-6 text-sm md:mb-16 md:text-base">{props.top.title}</p>

            <article
              dangerouslySetInnerHTML={{
                // eslint-disable-next-line @typescript-eslint/naming-convention
                __html: `${props.top.catchcopy}`,
              }}
            />
          </div>
        </div>

        <section className="container my-16 items-center justify-center md:flex md:flex-row-reverse">
          <div className="w-full bg-blue-200 p-6 md:ml-24 md:max-w-[500px] md:p-12">
            <h2 className="mx-auto max-w-[85px] border-b-4 border-blue-900 text-3xl font-bold md:ml-0 md:max-w-[100px] md:text-4xl">
              About
            </h2>
            <article
              className="py-6 text-sm leading-normal md:text-base"
              dangerouslySetInnerHTML={{
                // eslint-disable-next-line @typescript-eslint/naming-convention
                __html: `${props.top.aboutdescription}`,
              }}
            />
            <div className="flex gap-4">
              {props.top.githublink ? (
                <Link href={props.top.githublink}>
                  <GitHubSvg className="block h-6 w-6 fill-current text-gray-400" />
                </Link>
              ) : (
                <Link href="https://github.com/gabriel6181997">
                  <GitHubSvg className="block h-6 w-6 fill-current text-gray-400" />
                </Link>
              )}

              {props.top.linkedInlink ? (
                <Link href={props.top.linkedInlink}>
                  <LinkedInSvg className="block h-6 w-6 fill-current text-gray-400" />
                </Link>
              ) : (
                <Link href="https://www.linkedin.com/in/gabriel6181997/">
                  <LinkedInSvg className="block h-6 w-6 fill-current text-gray-400" />
                </Link>
              )}
            </div>

            <Link
              href="/about"
              className="mt-4 flex items-center justify-end font-bold text-blue-900 duration-300 hover:text-white"
            >
              <p>~ MORE</p>
              <span className="mb-1 ml-1 text-3xl">&#10230;</span>
            </Link>
          </div>

          <div className="mt-8 text-center md:mt-0 md:text-left">
            <Image src={props.top.selfportrait.url} alt="self" width={200} height={300} />
          </div>
        </section>

        <section className="bg-blue-200 py-12">
          <div className="container">
            <Title variant="underlined" className="max-w-[80px] text-center text-3xl md:text-4xl">
              Blog
            </Title>
            <ul className="flex flex-col gap-6 pt-8 md:flex-row md:justify-center">
              {props.blogData.contents.map((blog, index) => {
                return (
                  <Card
                    key={index}
                    href={`/blog/${blog.id}`}
                    image={blog.image.url}
                    title={blog.title}
                    publishedAt={blog.publishedAt}
                    revisedAt={blog.revisedAt}
                  />
                );
              })}
            </ul>

            <div className="pt-8 text-center">
              <MoreButton href="/blog" />
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container">
            <Title variant="underlined" className="max-w-[90px] text-center text-3xl md:text-4xl">
              Work
            </Title>

            <ul className="flex flex-col gap-6 pt-8 md:flex-row md:justify-center">
              {props.workData.contents.map((work, index) => {
                return (
                  <Card
                    key={index}
                    href={`/work/${work.id}`}
                    image={work.image.url}
                    title={work.title}
                    publishedAt={work.publishedAt}
                    revisedAt={work.revisedAt}
                  />
                );
              })}
            </ul>
            <div className="pt-8 text-center">
              <MoreButton href="/work" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <div className="block md:hidden">
        <ButtonNavigation />
      </div>
    </>
  );
};

export default Home;
