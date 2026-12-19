import { defineConfig } from "vitest/config";

// 日付の表示がテストを動かすマシンのタイムゾーンで変わらないように、UTC に固定する
process.env.TZ = "UTC";

export default defineConfig({
  resolve: {
    // tsconfig の paths（"src/*"）をそのまま使う
    tsconfigPaths: true,
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
