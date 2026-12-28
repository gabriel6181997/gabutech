import Image from "next/image";
import Link from "next/link";
import { Card } from "src/components/blogandproduct/Card";
import { ButtonNavigation } from "src/components/layouts/ButtonNavigation";
import { Footer } from "src/components/layouts/Footer";
import { Header } from "src/components/layouts/Header";
import { Title } from "src/components/layouts/Title";
import { MoreButton } from "src/components/shared/MoreButton";
import { SocialLinks } from "src/components/shared/SocialLinks";
import { getLatestPosts, getTop } from "src/libs/microcms";
import { sanitizeHtml } from "src/libs/sanitizeHtml";
import { SITE_NAME, SITE_URL } from "src/utils/siteutil";

export const revalidate = 60;

// Google の検索結果に出るサイト名の希望を伝える。ないと、ドメインの持ち主の「Vercel」と表示されることがある。
// Google はトップページのものだけを読むので、layout.tsx ではなくここに置く
const WEB_SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  // サイト名が採用されないときの候補
  alternateName: new URL(SITE_URL).host,
  url: `${SITE_URL}/`,
};

const HomePage = async () => {
  const [top, blogs, products] = await Promise.all([
    getTop(),
    getLatestPosts("blogs", 3),
    getLatestPosts("product", 3),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // microCMS の値を含まない固定の JSON なので、sanitizeHtml は通さない
          // eslint-disable-next-line @typescript-eslint/naming-convention
          __html: JSON.stringify(WEB_SITE_JSON_LD),
        }}
      />
      <Header />
      <main className="mx-auto mt-10 md:mt-[60px]">
        <div className="container mx-auto block items-center md:flex md:flex-row-reverse md:justify-center lg:justify-around">
          <Image src={top.firstviewimage.url} alt="firstview" width={550} height={550} className="mx-auto md:mx-0" />
          <div className="mt-5 md:mt-0 md:mr-5 lg:mr-0">
            <h1 className="pb-2 text-3xl font-bold sm:text-4xl lg:text-5xl">ガブリエル</h1>
            <p className="mb-6 text-sm md:mb-16 md:text-base">{top.title}</p>

            <article
              dangerouslySetInnerHTML={{
                // eslint-disable-next-line @typescript-eslint/naming-convention
                __html: sanitizeHtml(top.catchcopy),
              }}
            />
          </div>
        </div>

        <section className="container my-16 items-center justify-center md:flex md:flex-row-reverse">
          <div className="w-full bg-blue-200 p-6 md:ml-24 md:max-w-[500px] md:p-12">
            <h2 className="mx-auto w-fit border-b-4 border-blue-900 text-3xl font-bold md:ml-0 md:text-4xl">About</h2>
            <article
              className="py-6 text-sm leading-normal md:text-base"
              dangerouslySetInnerHTML={{
                // eslint-disable-next-line @typescript-eslint/naming-convention
                __html: sanitizeHtml(top.aboutdescription),
              }}
            />
            <SocialLinks
              githubUrl={top.githublink}
              linkedInUrl={top.linkedInlink}
              iconClassName="block h-6 w-6 fill-current text-gray-400"
            />

            <Link
              href="/about"
              className="mt-4 flex items-center justify-end font-bold text-blue-900 duration-300 hover:text-white"
            >
              <p>~ MORE</p>
              <span className="mb-1 ml-1 text-3xl">&#10230;</span>
            </Link>
          </div>

          <div className="mt-8 text-center md:mt-0 md:text-left">
            <Image
              src={top.selfportrait.url}
              alt="self"
              width={200}
              height={Math.round((200 * top.selfportrait.height) / top.selfportrait.width)}
              className="mx-auto md:mx-0"
            />
          </div>
        </section>

        <section className="bg-blue-200 py-12">
          <div className="container">
            <Title variant="underlined" className="text-center text-3xl md:text-4xl">
              Blog
            </Title>
            <ul className="flex flex-col gap-6 pt-8 md:flex-row md:justify-center">
              {blogs.contents.map((blog, index) => {
                return (
                  <Card
                    key={index}
                    href={`/blog/${blog.id}`}
                    image={blog.image.url}
                    title={blog.title}
                    publishedAt={blog.publishedAt}
                    revisedAt={blog.revisedAt}
                  />
                );
              })}
            </ul>

            <div className="pt-8 text-center">
              <MoreButton href="/blog" />
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container">
            <Title variant="underlined" className="text-center text-3xl md:text-4xl">
              Product
            </Title>

            <ul className="flex flex-col gap-6 pt-8 md:flex-row md:justify-center">
              {products.contents.map((product, index) => {
                return (
                  <Card
                    key={index}
                    href={`/product/${product.id}`}
                    image={product.image.url}
                    title={product.title}
                    publishedAt={product.publishedAt}
                    revisedAt={product.revisedAt}
                  />
                );
              })}
            </ul>
            <div className="pt-8 text-center">
              <MoreButton href="/product" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <div className="block md:hidden">
        <ButtonNavigation />
      </div>
    </>
  );
};

export default HomePage;
