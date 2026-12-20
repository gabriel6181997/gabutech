// API Routes のテストで使う、リクエストとレスポンスの偽物
import type { NextApiHandler, NextApiRequest, NextApiResponse } from "next";
import { vi } from "vitest";

export const createReq = (method: string, query: NextApiRequest["query"] = {}) => {
  return { method, query } as NextApiRequest;
};

export const createRes = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    setHeader: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res;
};

/** ハンドラを呼び、status や json に何が渡されたかを確かめられるレスポンスを返す */
export const callHandler = async (handler: NextApiHandler, req: NextApiRequest) => {
  const res = createRes();
  await handler(req, res as unknown as NextApiResponse);
  return res;
};
