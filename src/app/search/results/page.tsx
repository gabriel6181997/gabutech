import { Suspense } from "react";
import { Layout } from "src/components/layouts/Layout";
import { SearchResults, SearchResultsView } from "src/components/search/SearchResults";

const SearchResultsPage = () => {
  return (
    <Layout>
      {/* URL のクエリはブラウザでしか分からないので、それまでは読み込み中の画面を出す */}
      <Suspense fallback={<SearchResultsView keyword="" isLoading results={[]} />}>
        <SearchResults />
      </Suspense>
    </Layout>
  );
};

export default SearchResultsPage;
