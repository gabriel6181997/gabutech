import { Suspense } from "react";
import { ArchivePosts, ArchivePostsView } from "src/components/archive/ArchivePosts";
import { Layout } from "src/components/layouts/Layout";

const ArchivePage = () => {
  return (
    <Layout>
      {/* URL のクエリはブラウザでしか分からないので、それまでは読み込み中の画面を出す */}
      <Suspense fallback={<ArchivePostsView month="" isLoading posts={[]} />}>
        <ArchivePosts />
      </Suspense>
    </Layout>
  );
};

export default ArchivePage;
