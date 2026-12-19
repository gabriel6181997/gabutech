import "src/styles/globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";

// App Router のページ共通の <head>。Pages Router 側は引き続き src/pages/_app.tsx の内容が使われる。
export const metadata: Metadata = {
  metadataBase: new URL("https://gabutech.vercel.app"),
  title: "Gabutech",
  description: "ガブリエルの自己紹介・ブログ・プロダクト紹介のまとめサイト",
  openGraph: {
    url: "https://gabutech.vercel.app/",
    images: [{ url: "/img/logo.png", alt: "Gabutech" }],
  },
  twitter: {
    card: "summary",
    creator: "@gabu_ITengineer",
    site: "https://gabutech.vercel.app/",
  },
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
