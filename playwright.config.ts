import { defineConfig, devices } from "@playwright/test";

// 3000 番や、ほかの作業で使っているポートとぶつからないようにする
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  // microCMS の実際のデータを読むので、失敗したら1回だけやり直す
  retries: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Next.js のガイドに従い、本番用にビルドしたサイトに対してテストする
  webServer: {
    command: `yarn build && yarn start -p ${PORT}`,
    url: BASE_URL,
    // 手元では、すでに起動しているサーバーがあればそれを使う
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
