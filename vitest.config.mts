import { defineConfig } from "vitest/config";

// 本番（Vercel）と同じ UTC で動かし、テストを動かすマシンのタイムゾーンで結果が変わらないようにする
process.env.TZ = "UTC";

export default defineConfig({
  resolve: {
    // tsconfig の paths（"src/*"）をそのまま使う
    tsconfigPaths: true,
  },
  test: {
    projects: [
      {
        // 関数や API Routes のテスト（.ts）は Node で動かす
        extends: true,
        test: {
          name: "unit",
          include: ["tests/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        // コンポーネントやページを描画するテスト（.tsx）は、ブラウザの代わりに jsdom で動かす
        extends: true,
        test: {
          name: "components",
          include: ["tests/**/*.test.tsx"],
          environment: "jsdom",
          setupFiles: ["tests/setup/components.ts"],
        },
      },
    ],
  },
});
