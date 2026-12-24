import { getPost, getPostList, getPostsPage } from "src/libs/microcms";
import { getPostDetailPaths, getPostDetailProps, getPostListPaths, getPostListProps } from "src/libs/postPages";
import type { Blog, Blogs } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/microcms", () => {
  return { getPost: vi.fn(), getPostList: vi.fn(), getPostsPage: vi.fn() };
});

const mockedGetPost = vi.mocked(getPost);
const mockedGetPostList = vi.mocked(getPostList);
const mockedGetPostsPage = vi.mocked(getPostsPage);

const createPost = (content: string) => {
  return { id: "post-1", title: "記事", content } as Blog;
};

const createPostList = (overrides: Partial<Blogs>) => {
  return { contents: [], limit: 10, offset: 0, totalCount: 0, ...overrides } as Blogs;
};

/** microcms-js-sdk が投げるリクエストエラーと同じ形のエラー */
const createMicroCMSError = (status: number) => {
  return Object.assign(new Error(`fetch API response status: ${status}`), {
    status,
    url: "https://example.microcms.io/api/v1/blogs/unknown",
    originalError: undefined,
  });
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("getPostDetailProps", () => {
  it("記事と、h2 から作った目次を返す", async () => {
    mockedGetPost.mockResolvedValue(createPost('<h2 id="intro">はじめに</h2><p>本文</p><h2 id="summary">まとめ</h2>'));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(mockedGetPost).toHaveBeenCalledWith("blogs", "post-1");
    expect(result).toMatchObject({
      props: {
        post: { id: "post-1" },
        tableOfContents: [
          { text: "はじめに", id: "intro", level: "h2" },
          { text: "まとめ", id: "summary", level: "h2" },
        ],
      },
      revalidate: 60,
    });
  });

  it("本文に表示用のクラスを付ける", async () => {
    mockedGetPost.mockResolvedValue(createPost('<h2 id="intro">はじめに</h2>'));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.parsedHtml", expect.stringContaining("border-l-4"));
  });

  it("h3 以下の見出しは目次に入れない", async () => {
    mockedGetPost.mockResolvedValue(createPost('<h2 id="a">A</h2><h3 id="b">B</h3>'));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.tableOfContents", [{ text: "A", id: "a", level: "h2" }]);
  });

  it("id のない見出しは、id を空文字にする", async () => {
    mockedGetPost.mockResolvedValue(createPost("<h2>はじめに</h2>"));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.tableOfContents", [{ text: "はじめに", id: "", level: "h2" }]);
  });

  it("見出しの中にタグがあっても、見出しの文字を目次に入れる", async () => {
    mockedGetPost.mockResolvedValue(createPost('<h2 id="intro"><strong>はじめに</strong></h2>'));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.tableOfContents", [{ text: "はじめに", id: "intro", level: "h2" }]);
  });

  it("中身が空の見出しがあっても、ページを生成できる", async () => {
    mockedGetPost.mockResolvedValue(createPost('<h2 id="empty"></h2>'));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.tableOfContents", [{ text: "", id: "empty", level: "h2" }]);
  });

  it("本文が空の記事（microCMS は content を返さない）も、空の本文としてページを生成する", async () => {
    mockedGetPost.mockResolvedValue({ id: "post-1", title: "記事" } as Blog);

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.tableOfContents", []);
    expect(result).toHaveProperty("props.parsedHtml");
  });

  it("ブログと作品で、それぞれの記事の絶対 URL を返す", async () => {
    mockedGetPost.mockResolvedValue(createPost("<p>本文</p>"));

    expect(await getPostDetailProps("blogs", "post-1")).toHaveProperty(
      "props.url",
      "https://gabutech.vercel.app/blog/post-1",
    );
    expect(await getPostDetailProps("product", "post-1")).toHaveProperty(
      "props.url",
      "https://gabutech.vercel.app/product/post-1",
    );
  });

  it("説明文は、見出しと表を除いた本文の段落から作る", async () => {
    mockedGetPost.mockResolvedValue(
      createPost(
        "<h2>はじめに</h2><p>1つ目の段落。</p><table><tbody><tr><td><p>セル</p></td></tr></tbody></table><p>2つ目の\n段落。</p>",
      ),
    );

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.description", "1つ目の段落。 2つ目の 段落。");
  });

  it("説明文は120文字で切り、「…」を付ける", async () => {
    mockedGetPost.mockResolvedValue(createPost(`<p>${"あ".repeat(130)}</p>`));

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.description", `${"あ".repeat(120)}…`);
  });

  it("本文に段落がないときは、サイトの説明文を使う", async () => {
    mockedGetPost.mockResolvedValue({ id: "post-1", title: "記事" } as Blog);

    const result = await getPostDetailProps("blogs", "post-1");

    expect(result).toHaveProperty("props.description", "ガブリエルの自己紹介・ブログ・プロダクト紹介のまとめサイト");
  });

  it("存在しない記事（microCMS の 404）は notFound にする", async () => {
    mockedGetPost.mockRejectedValue(createMicroCMSError(404));

    const result = await getPostDetailProps("blogs", "unknown");

    expect(result).toEqual({ notFound: true, revalidate: 60 });
  });

  it("404 以外のエラーは、そのまま投げる", async () => {
    const error = createMicroCMSError(500);
    mockedGetPost.mockRejectedValue(error);

    await expect(getPostDetailProps("blogs", "post-1")).rejects.toBe(error);
  });

  it("microCMS 以外のエラーも、そのまま投げる", async () => {
    const error = new Error("network down");
    mockedGetPost.mockRejectedValue(error);

    await expect(getPostDetailProps("blogs", "post-1")).rejects.toBe(error);
  });
});

describe("getPostDetailPaths", () => {
  it("記事の id から、詳細ページのパスを作る", async () => {
    mockedGetPostList.mockResolvedValue(createPostList({ contents: [{ id: "a" }, { id: "b" }] as Blog[] }));

    const result = await getPostDetailPaths("product");

    expect(mockedGetPostList).toHaveBeenCalledWith("product", { fields: "id" });
    expect(result).toEqual({ paths: ["/product/a", "/product/b"], fallback: "blocking" });
  });
});

describe("getPostListPaths", () => {
  it.each([
    [0, []],
    [9, ["/blog/page/1"]],
    [10, ["/blog/page/1", "/blog/page/2"]],
    [20, ["/blog/page/1", "/blog/page/2", "/blog/page/3"]],
  ])("記事が %i 件のときは、1ページ9件でパスを作る", async (totalCount, paths) => {
    mockedGetPostList.mockResolvedValue(createPostList({ totalCount }));

    const result = await getPostListPaths("blogs");

    expect(mockedGetPostList).toHaveBeenCalledWith("blogs", { limit: 0 });
    expect(result).toEqual({ paths, fallback: "blocking" });
  });
});

describe("getPostListProps", () => {
  it("URL のページ番号のページの記事を返す", async () => {
    const posts = createPostList({ totalCount: 20, offset: 9 });
    mockedGetPostsPage.mockResolvedValue(posts);

    const result = await getPostListProps("blogs", "2");

    expect(mockedGetPostsPage).toHaveBeenCalledWith("blogs", 2);
    expect(result).toEqual({ props: { posts }, revalidate: 60 });
  });

  it("最後のページも表示する", async () => {
    const posts = createPostList({ totalCount: 20, offset: 18 });
    mockedGetPostsPage.mockResolvedValue(posts);

    const result = await getPostListProps("blogs", "3");

    expect(result).toEqual({ props: { posts }, revalidate: 60 });
  });

  it("記事が0件でも、1ページ目は空の一覧として表示する", async () => {
    const posts = createPostList({ totalCount: 0 });
    mockedGetPostsPage.mockResolvedValue(posts);

    const result = await getPostListProps("product", "1");

    expect(result).toEqual({ props: { posts }, revalidate: 60 });
  });

  it.each([
    ["0のとき", "0"],
    ["マイナスのとき", "-1"],
    ["小数のとき", "1.5"],
    ["数字でないとき", "abc"],
    ["先頭が0のとき", "01"],
    ["空文字のとき", ""],
    ["ないとき", undefined],
    ["複数あるとき", ["1", "2"]],
  ])("ページ番号が%sは notFound にし、microCMS を呼ばない", async (_, pageParam) => {
    const result = await getPostListProps("blogs", pageParam);

    expect(result).toEqual({ notFound: true, revalidate: 60 });
    expect(mockedGetPostsPage).not.toHaveBeenCalled();
  });

  it.each([
    [20, "4"],
    [9, "2"],
    [0, "2"],
  ])("記事が %i 件のとき、%s ページ目は存在しないので notFound にする", async (totalCount, pageParam) => {
    mockedGetPostsPage.mockResolvedValue(createPostList({ totalCount }));

    const result = await getPostListProps("blogs", pageParam);

    expect(result).toEqual({ notFound: true, revalidate: 60 });
  });
});
