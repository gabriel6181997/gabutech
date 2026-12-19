import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandwork/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { client } from "src/libs/client";
import type { Blog, Blogs, Work, Works } from "src/types/types";

type FetchedPosts = {
  publishedDate: string;
  posts: (Blog | Work)[];
};

const fetchPostsByDate = async (publishedDate: string): Promise<(Blog | Work)[]> => {
  try {
    const blogData: Blogs = await client.get({
      endpoint: "blogs",
      queries: { limit: 1000, filters: `publishedAt[contains]${publishedDate}` },
    });

    const workData: Works = await client.get({
      endpoint: "works",
      queries: { limit: 1000, filters: `publishedAt[contains]${publishedDate}` },
    });

    return [...blogData.contents, ...workData.contents];
  } catch {
    throw new Error(`記事の情報を取得できませんでした！`);
  }
};

const Archive = () => {
  const router = useRouter();
  const publishedDate = typeof router.query.publishedAt === "string" ? router.query.publishedAt : "";
  const [fetched, setFetched] = useState<FetchedPosts>();

  useEffect(() => {
    if (!router.isReady || !publishedDate) return;
    let isCancelled = false;
    fetchPostsByDate(publishedDate).then((posts) => {
      if (!isCancelled) setFetched({ publishedDate, posts });
    });
    return () => {
      isCancelled = true;
    };
  }, [router.isReady, publishedDate]);

  // 今の publishedDate の結果がまだ届いていない間はローディング中とする
  const isLoading = !router.isReady || (publishedDate !== "" && fetched?.publishedDate !== publishedDate);
  const postInfo = fetched?.publishedDate === publishedDate ? fetched.posts : [];

  return (
    <Layout>
      <Title bigTitle variant="box" className="mb-6 text-3xl md:text-4xl">
        {publishedDate}
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {isLoading ? (
          <ReactLoading type="spin" color="#BFDBFE" height={"10%"} width={"10%"} />
        ) : (
          postInfo.map((post, index) => {
            return post.isWork ? (
              <Card
                key={index}
                href={`/work/${post.id}`}
                image={post.image.url}
                title={post.title}
                publishedAt={post.publishedAt}
                revisedAt={post.revisedAt}
              />
            ) : (
              <Card
                key={index}
                href={`/blog/${post.id}`}
                image={post.image.url}
                title={post.title}
                publishedAt={post.publishedAt}
                revisedAt={post.revisedAt}
              />
            );
          })
        )}
      </ul>
    </Layout>
  );
};

export default Archive;
