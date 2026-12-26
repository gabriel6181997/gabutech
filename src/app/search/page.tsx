import { Layout } from "src/components/layouts/Layout";
import { Title } from "src/components/layouts/Title";

const SearchPage = () => {
  return (
    <Layout>
      <Title className="text-3xl md:text-4xl" variant="box" bigTitle>
        検索
      </Title>
    </Layout>
  );
};

export default SearchPage;
