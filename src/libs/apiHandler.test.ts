import type { NextApiRequest, NextApiResponse } from "next";
import { BadRequestError, createGetHandler, getQueryString } from "src/libs/apiHandler";
import { afterEach, describe, expect, it, vi } from "vitest";

const createReq = (method: string, query: NextApiRequest["query"] = {}) => {
  return { method, query } as NextApiRequest;
};

const createRes = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    setHeader: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res;
};

const callHandler = async (handler: ReturnType<typeof createGetHandler>, req: NextApiRequest) => {
  const res = createRes();
  await handler(req, res as unknown as NextApiResponse);
  return res;
};

describe("getQueryString", () => {
  it("文字列はそのまま返す", () => {
    expect(getQueryString("typescript")).toBe("typescript");
  });

  it("配列と undefined は空文字にする", () => {
    expect(getQueryString(["a", "b"])).toBe("");
    expect(getQueryString(undefined)).toBe("");
  });
});

describe("createGetHandler", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("GET では取得したデータを 200 で返し、キャッシュさせる", async () => {
    const fetchData = vi.fn().mockResolvedValue({ contents: [] });
    const res = await callHandler(createGetHandler(fetchData), createReq("GET", { q: "next" }));

    expect(fetchData).toHaveBeenCalledWith({ q: "next" });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ contents: [] });
    expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  });

  it("GET 以外は 405 を返し、データを取得しない", async () => {
    const fetchData = vi.fn();
    const res = await callHandler(createGetHandler(fetchData), createReq("POST"));

    expect(fetchData).not.toHaveBeenCalled();
    expect(res.setHeader).toHaveBeenCalledWith("Allow", "GET");
    expect(res.status).toHaveBeenCalledWith(405);
  });

  it("BadRequestError は 400 にして、メッセージを返す", async () => {
    const fetchData = vi.fn().mockRejectedValue(new BadRequestError("q is required"));
    const res = await callHandler(createGetHandler(fetchData), createReq("GET"));

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "q is required" });
  });

  it("それ以外のエラーは 500 にして、詳細を返さない", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("microCMS API key is invalid");
    const fetchData = vi.fn().mockRejectedValue(error);
    const res = await callHandler(createGetHandler(fetchData), createReq("GET"));

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Failed to fetch data" });
    expect(res.setHeader).not.toHaveBeenCalledWith("Cache-Control", expect.anything());
    expect(consoleError).toHaveBeenCalledWith(error);
  });
});
