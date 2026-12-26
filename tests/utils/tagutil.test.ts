import { decodeTagParam, getTagPath } from "src/utils/tagutil";
import { describe, expect, it } from "vitest";

describe("getTagPath", () => {
  it("英数字のタグは、そのまま URL にする", () => {
    expect(getTagPath("TypeScript")).toBe("/tag/TypeScript");
  });

  it("日本語のタグは、エンコードして URL にする", () => {
    expect(getTagPath("大学院")).toBe("/tag/%E5%A4%A7%E5%AD%A6%E9%99%A2");
  });

  it.each([
    ["CI/CD", "/tag/CI%2FCD"],
    ["C#", "/tag/C%23"],
    ["Q&A?", "/tag/Q%26A%3F"],
    ["Next.js 入門", "/tag/Next.js%20%E5%85%A5%E9%96%80"],
  ])("「%s」は、URL の区切りと間違われないように %s にする", (tagName, path) => {
    expect(getTagPath(tagName)).toBe(path);
  });
});

describe("decodeTagParam", () => {
  it.each(["大学院", "CI/CD", "C#", "100%"])("getTagPath でエンコードした「%s」を元に戻す", (tagName) => {
    expect(decodeTagParam(getTagPath(tagName).replace("/tag/", ""))).toBe(tagName);
  });

  it("壊れた値は、例外を投げずにそのまま返す", () => {
    expect(decodeTagParam("%")).toBe("%");
  });
});
