import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandproduct/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { fetchPostsByMonth } from "src/libs/apiClient";
import type { Blog, Product } from "src/types/types";

type FetchedPosts = {
  publishedDate: string;
  posts: (Blog | Product)[];
};

const Archive = () => {
  const router = useRouter();
  const publishedDate = typeof router.query.publishedAt === "string" ? router.query.publishedAt : "";
  const [fetched, setFetched] = useState<FetchedPosts>();

  useEffect(() => {
    if (!router.isReady || !publishedDate) return;
    let isCancelled = false;
    fetchPostsByMonth(publishedDate)
      .then((posts) => {
        if (!isCancelled) setFetched({ publishedDate, posts });
      })
      .catch((e) => {
        console.error("記事の情報を取得できませんでした！", e);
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
            return post.isProduct ? (
              <Card
                key={index}
                href={`/product/${post.id}`}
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
