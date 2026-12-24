import { describe, expect, it } from "vitest";

import nextConfig from "../next.config.js";

describe("next.config.js", () => {
  it("作品ページの古い URL（/work 以下）を /product 以下へ恒久的に転送する", async () => {
    // SNS や検索結果に残っている /work のリンクが切れないようにするため
    const redirects = await nextConfig.redirects();

    expect(redirects).toEqual(
      expect.arrayContaining([
        { source: "/work", destination: "/product", permanent: true },
        { source: "/work/:path*", destination: "/product/:path*", permanent: true },
      ]),
    );
  });
});
