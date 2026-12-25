import type { MetadataRoute } from "next";
import { SITE_URL } from "src/utils/siteutil";

// /api も拒否しない。アーカイブなどはブラウザで /api からデータを取るので、拒否すると Google が中身を読めなくなる
const robots = (): MetadataRoute.Robots => {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
};

export default robots;
