module.exports = {
  reactStrictMode: true,
  // next dev が AGENTS.md に自動生成のブロックを書き込まないようにする
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.microcms-assets.io" }],
  },
  // 作品ページの URL を /work から /product に変えた。SNS や検索結果に残っている古いリンクが切れないよう転送する
  redirects: async () => {
    return [
      { source: "/work", destination: "/product", permanent: true },
      { source: "/work/:path*", destination: "/product/:path*", permanent: true },
    ];
  },
};
