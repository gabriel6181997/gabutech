import type { NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ReactLoading from "react-loading";
import { Card } from "src/components/blogandwork/Card";
import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";
import { client } from "src/libs/client";
import type { Blog, Blogs, Work, Works } from "src/types/types";

type FetchedResults = {
  keyword: string;
  results: (Blog | Work)[];
};

const fetchSearchResults = async (keyword: string): Promise<(Blog | Work)[]> => {
  try {
    const blogData: Blogs = await client.get({ endpoint: "blogs", queries: { q: keyword } });
    const workData: Works = await client.get({ endpoint: "works", queries: { q: keyword } });
    return [...blogData.contents, ...workData.contents];
  } catch {
    throw new Error(`記事の情報を取得できませんでした！`);
  }
};

const ResultsPage: NextPage = () => {
  const router = useRouter();
  const searchKeyword = typeof router.query.keyword === "string" ? router.query.keyword : "";
  const [fetched, setFetched] = useState<FetchedResults>();

  useEffect(() => {
    if (!router.isReady || !searchKeyword) return;
    let isCancelled = false;
    fetchSearchResults(searchKeyword).then((results) => {
      if (!isCancelled) setFetched({ keyword: searchKeyword, results });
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
            return result.isWork ? (
              <Card
                key={result.title}
                href={`/work/${result.id}`}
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
