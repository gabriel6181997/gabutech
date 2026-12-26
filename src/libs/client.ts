import { createClient } from "microcms-js-sdk";

// サーバー側（Server Components と API Routes）でだけ使うこと。
// 環境変数に NEXT_PUBLIC_ を付けていないので、ブラウザ側では値が空になる。
const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
const apiKey = process.env.MICROCMS_API_KEY;

if (!serviceDomain || !apiKey) {
  throw new Error("環境変数 MICROCMS_SERVICE_DOMAIN と MICROCMS_API_KEY を設定してください（.env.example を参照）");
}

export const client = createClient({ serviceDomain, apiKey });
