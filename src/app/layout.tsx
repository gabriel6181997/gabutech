import "src/styles/globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  DEFAULT_OG_IMAGE_URL,
  GOOGLE_SITE_VERIFICATION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  TWITTER_HANDLE,
} from "src/utils/siteutil";

// 全ページ共通の <head>。記事のページは generateMetadata で上書きする
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_OG_IMAGE_URL, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary",
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
  verification: { google: GOOGLE_SITE_VERIFICATION },
};

type Props = {
  children: ReactNode;
};

const RootLayout = (props: Props) => {
  return (
    // globals.css の scroll-behavior: smooth を、ページの移動時だけ無効にする（付けないと、移動のたびに上まで流れるように動く）
    <html lang="ja" data-scroll-behavior="smooth">
      <body className="h-screen md:h-full">{props.children}</body>
    </html>
  );
};

export default RootLayout;
