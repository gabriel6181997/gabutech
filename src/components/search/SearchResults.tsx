"use client";

import { useSearchParams } from "next/navigation";
import type { FC } from "react";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandproduct/Card";
import { Title } from "src/components/layouts/Title";
import { fetchSearchResults } from "src/libs/apiClient";
import type { Blog, Product } from "src/types/types";

type ViewProps = {
  keyword: string;
  isLoading: boolean;
  results: (Blog | Product)[];
};

/** 検索結果の画面。URL のキーワードを読み取る前の表示（Suspense の fallback）にも使う */
export const SearchResultsView: FC<ViewProps> = (props) => {
  return (
    <>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        {props.keyword}の検索結果
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {props.isLoading ? (
          <ReactLoading type="spin" color="#BFDBFE" height={"10%"} width={"10%"} />
        ) : props.results.length > 0 ? (
          props.results.map((result) => {
            return result.isProduct ? (
              <Card
                key={result.title}
                href={`/product/${result.id}`}
                image={result.image.url}
                title={result.title}
                publishedAt={result.publishedAt}
                revisedAt={result.revisedAt}
              />
            ) : (
              <Card
                key={result.title}
                href={`/blog/${result.id}`}
                image={result.image.url}
                title={result.title}
                publishedAt={result.publishedAt}
                revisedAt={result.revisedAt}
              />
            );
          })
        ) : (
          <p className="font-bold">該当記事は見つかりませんでした！</p>
        )}
      </ul>
    </>
  );
};

type FetchedResults = {
  keyword: string;
  results: (Blog | Product)[];
};

export const SearchResults = () => {
  const searchKeyword = useSearchParams()?.get("keyword") ?? "";
  const [fetched, setFetched] = useState<FetchedResults>();

  useEffect(() => {
    if (!searchKeyword) return;
    let isCancelled = false;
    fetchSearchResults(searchKeyword)
      .then((results) => {
        if (!isCancelled) setFetched({ keyword: searchKeyword, results });
      })
      .catch((e) => {
        console.error("記事の情報を取得できませんでした！", e);
      });
    return () => {
      isCancelled = true;
    };
  }, [searchKeyword]);

  // 今の検索語の結果がまだ届いていない間はローディング中とする
  const isLoading = searchKeyword !== "" && fetched?.keyword !== searchKeyword;
  const results = fetched?.keyword === searchKeyword ? fetched.results : [];

  return <SearchResultsView keyword={searchKeyword} isLoading={isLoading} results={results} />;
};
