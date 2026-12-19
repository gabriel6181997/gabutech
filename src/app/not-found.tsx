import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";

// src/app があると、存在しないページの表示は App Router の not-found が受け持つ（src/pages/404.tsx は使われない）
const NotFound = () => {
  return (
    <Layout>
      <Title bigTitle variant="box" className="mb-6 text-3xl md:text-4xl">
        404 - Page Not Found
      </Title>
      <p className="font-bold">お探しのページは見つかりませんでした。</p>
    </Layout>
  );
};

export default NotFound;
