"use client";

import { useSearchParams } from "next/navigation";
import type { FC } from "react";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandproduct/Card";
import { Title } from "src/components/layouts/Title";
import { fetchPostsByMonth } from "src/libs/apiClient";
import type { Blog, Product } from "src/types/types";

type ViewProps = {
  month: string;
  isLoading: boolean;
  posts: (Blog | Product)[];
};

/** 月別の記事の画面。URL の年月を読み取る前の表示（Suspense の fallback）にも使う */
export const ArchivePostsView: FC<ViewProps> = (props) => {
  return (
    <>
      <Title bigTitle variant="box" className="mb-6 text-3xl md:text-4xl">
        {props.month}
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {props.isLoading ? (
          <ReactLoading type="spin" color="#BFDBFE" height={"10%"} width={"10%"} />
        ) : (
          props.posts.map((post, index) => {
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
    </>
  );
};

type FetchedPosts = {
  month: string;
  posts: (Blog | Product)[];
};

export const ArchivePosts = () => {
  const month = useSearchParams()?.get("publishedAt") ?? "";
  const [fetched, setFetched] = useState<FetchedPosts>();

  useEffect(() => {
    if (!month) return;
    let isCancelled = false;
    fetchPostsByMonth(month)
      .then((posts) => {
        if (!isCancelled) setFetched({ month, posts });
      })
      .catch((e) => {
        console.error("記事の情報を取得できませんでした！", e);
      });
    return () => {
      isCancelled = true;
    };
  }, [month]);

  // 今の月の結果がまだ届いていない間はローディング中とする
  const isLoading = month !== "" && fetched?.month !== month;
  const posts = fetched?.month === month ? fetched.posts : [];

  return <ArchivePostsView month={month} isLoading={isLoading} posts={posts} />;
};
