import sitemap from "src/app/sitemap";
import { client } from "src/libs/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/client", () => {
  return { client: { get: vi.fn() } };
});

const mockedGet = vi.mocked(client.get);

afterEach(() => {
  vi.resetAllMocks();
});

describe("sitemap", () => {
  it("固定ページと、ブログと作品の全記事を絶対 URL で載せる", async () => {
    mockedGet.mockImplementation(async ({ endpoint }) => {
      return { contents: [{ id: `${endpoint}-1`, revisedAt: "2026-01-02T03:00:00.000Z" }] };
    });

    const entries = await sitemap();

    const queries = { limit: 1000, fields: "id,revisedAt" };
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries });
    expect(entries).toContainEqual({ url: "https://gabutech.vercel.app/" });
    expect(entries).toContainEqual({
      url: "https://gabutech.vercel.app/blog/blogs-1",
      lastModified: "2026-01-02T03:00:00.000Z",
    });
    expect(entries).toContainEqual({
      url: "https://gabutech.vercel.app/product/product-1",
      lastModified: "2026-01-02T03:00:00.000Z",
    });
  });

  it("記事が0件でも、固定ページは載せる", async () => {
    mockedGet.mockResolvedValue({ contents: [] });

    expect(await sitemap()).toContainEqual({ url: "https://gabutech.vercel.app/blog" });
  });
});
