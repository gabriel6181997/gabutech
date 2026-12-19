import { defineConfig } from "vitest/config";

// 本番（Vercel）と同じ UTC で動かし、テストを動かすマシンのタイムゾーンで結果が変わらないようにする
process.env.TZ = "UTC";

export default defineConfig({
  resolve: {
    // tsconfig の paths（"src/*"）をそのまま使う
    tsconfigPaths: true,
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
