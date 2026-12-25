import "src/styles/globals.css";

import type { AppProps } from "next/app";
import Head from "next/head";
import { generateNextSeo } from "next-seo/pages";
import {
  DEFAULT_OG_IMAGE_URL,
  GOOGLE_SITE_VERIFICATION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  TWITTER_HANDLE,
} from "src/utils/siteutil";

// eslint-disable-next-line react/destructuring-assignment
const MyApp = ({ Component, pageProps }: AppProps) => {
  return (
    <>
      <Head>
        {generateNextSeo({
          title: SITE_NAME,
          description: SITE_DESCRIPTION,
          openGraph: {
            type: "website",
            url: `${SITE_URL}/`,
            siteName: SITE_NAME,
            images: [{ url: DEFAULT_OG_IMAGE_URL, alt: SITE_NAME }],
          },
          twitter: {
            handle: TWITTER_HANDLE,
            site: TWITTER_HANDLE,
            cardType: "summary",
          },
        })}
        <meta key="google-site-verification" name="google-site-verification" content={GOOGLE_SITE_VERIFICATION} />
      </Head>

      <Component {...pageProps} />
    </>
  );
};

export default MyApp;
