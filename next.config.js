module.exports = {
  reactStrictMode: true,
  // next dev が AGENTS.md に自動生成のブロックを書き込まないようにする
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.microcms-assets.io" }],
  },
};
