import type { NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandproduct/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { fetchSearchResults } from "src/libs/apiClient";
import type { Blog, Product } from "src/types/types";

type FetchedResults = {
  keyword: string;
  results: (Blog | Product)[];
};

const ResultsPage: NextPage = () => {
  const router = useRouter();
  const searchKeyword = typeof router.query.keyword === "string" ? router.query.keyword : "";
  const [fetched, setFetched] = useState<FetchedResults>();

  useEffect(() => {
    if (!router.isReady || !searchKeyword) return;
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
  }, [router.isReady, searchKeyword]);

  // 今の検索語の結果がまだ届いていない間はローディング中とする
  const isLoading = !router.isReady || (searchKeyword !== "" && fetched?.keyword !== searchKeyword);
  const results = fetched?.keyword === searchKeyword ? fetched.results : [];

  return (
    <Layout>
      <Title variant="box" className="text-3xl md:text-4xl" bigTitle>
        {searchKeyword}の検索結果
      </Title>
      <ul className="mt-10 flex flex-wrap justify-center gap-10">
        {isLoading ? (
          <ReactLoading type="spin" color="#BFDBFE" height={"10%"} width={"10%"} />
        ) : results.length > 0 ? (
          results.map((result) => {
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
    </Layout>
  );
};

export default ResultsPage;
