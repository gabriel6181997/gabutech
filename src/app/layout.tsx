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

// App Router のページ共通の <head>。Pages Router 側は引き続き src/pages/_app.tsx の内容が使われる。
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
    <html lang="ja">
      <body className="h-screen md:h-full">{props.children}</body>
    </html>
  );
};

export default RootLayout;
