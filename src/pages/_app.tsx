import "src/styles/globals.css";

import type { AppProps } from "next/app";
import Head from "next/head";
import { generateNextSeo } from "next-seo/pages";

// eslint-disable-next-line react/destructuring-assignment
const MyApp = ({ Component, pageProps }: AppProps) => {
  return (
    <>
      <Head>
        {generateNextSeo({
          title: "Gabutech",
          description: "ガブリエルの自己紹介・ブログ・プロダクト紹介のまとめサイト",
          openGraph: {
            url: `https://gabutech.vercel.app/`,
            images: [{ url: "/img/logo.png", alt: "Gabutech" }],
          },
          twitter: {
            handle: "@gabu_ITengineer",
            site: "https://gabutech.vercel.app/",
            cardType: "summary",
          },
        })}
      </Head>

      <Component {...pageProps} />
    </>
  );
};

export default MyApp;
