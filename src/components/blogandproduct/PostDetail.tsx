import Head from "next/head";
import Image from "next/image";
import { generateNextSeo } from "next-seo/pages";
import type { FC } from "react";
import { BiTime } from "react-icons/bi";
import { MdOutlineAutorenew } from "react-icons/md";
import { TableOfContents } from "src/components/blogandproduct/TableOfContents";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { Tag } from "src/components/shared/Tag";
import { fixDateFormat } from "src/libs/fixDateFormat";
import type { PostDetailProps } from "src/libs/postPages";
import { createPostSeo } from "src/libs/postSeo";

export const PostDetail: FC<PostDetailProps> = (props) => {
  return (
    <Layout>
      {/* _app.tsx のサイト共通の内容を、記事の内容で上書きする（next-seo のタグは key で重複を除かれる） */}
      <Head>
        {generateNextSeo(createPostSeo({ post: props.post, url: props.url, description: props.description }))}
      </Head>
      <Title bigTitle variant="box" className="mb-6 text-3xl md:text-4xl">
        {props.post.title}
      </Title>
      <Image
        src={props.post.image.url}
        alt={props.post.title}
        width={props.post.image.width}
        height={props.post.image.height}
        sizes="(min-width: 768px) 768px, 100vw"
        priority
        className="mx-auto h-auto w-full max-w-3xl"
      />
      <ul className="mt-6 flex flex-wrap gap-3">
        {props.post.tags?.map((tag, index) => {
          return (
            <li key={index}>
              <Tag tagName={tag.tagName} />
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex items-center">
        <div className="flex items-center">
          <BiTime className="pr-1 text-gray-600" size="20px" />
          <p className="font-bold">{fixDateFormat(props.post.publishedAt)}</p>
        </div>
        <div className="ml-3 flex items-center">
          <MdOutlineAutorenew className="pr-1 text-gray-600" size="20px" />
          <p className="font-bold">{fixDateFormat(props.post.revisedAt)}</p>
        </div>
      </div>
      {props.tableOfContents.length > 0 ? (
        <div className="my-4">
          <h3 className="pb-2 text-center font-bold">目次</h3>
          <TableOfContents tableOfContents={props.tableOfContents} />
        </div>
      ) : null}
      <article
        className="mt-4"
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: props.parsedHtml,
        }}
      />
    </Layout>
  );
};
