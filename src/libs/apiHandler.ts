import type { NextApiRequest, NextApiResponse } from "next";

type ErrorResponse = { message: string };

/** パラメータが不正なときに投げると、400 を返す */
export class BadRequestError extends Error {}

/** クエリの値を1つの文字列として取り出す（ない・複数あるときは空文字） */
export const getQueryString = (value: string | string[] | undefined) => {
  return typeof value === "string" ? value : "";
};

/**
 * microCMS からデータを取得して返す、GET 専用の API Route を作る。
 * API キーはサーバー側でだけ使い、ブラウザには結果だけを返す。
 */
export const createGetHandler = <T>(fetchData: (query: NextApiRequest["query"]) => Promise<T>) => {
  return async (req: NextApiRequest, res: NextApiResponse<T | ErrorResponse>) => {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ message: "Method Not Allowed" });
    }

    try {
      const data = await fetchData(req.query);
      // Vercel の CDN に60秒キャッシュさせ、microCMS へのリクエストを減らす
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      return res.status(200).json(data);
    } catch (e) {
      if (e instanceof BadRequestError) {
        return res.status(400).json({ message: e.message });
      }
      console.error(e);
      return res.status(500).json({ message: "Failed to fetch data" });
    }
  };
};
