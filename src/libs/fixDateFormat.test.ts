import { fixDateFormat } from "src/libs/fixDateFormat";
import { describe, expect, it } from "vitest";

describe("fixDateFormat", () => {
  it("ISO 形式の日時を「YYYY年M月D日」にする", () => {
    expect(fixDateFormat("2026-12-19T03:00:00.000Z")).toBe("2026年12月19日");
  });

  it("月と日を0埋めしない", () => {
    expect(fixDateFormat("2026-01-05T03:00:00.000Z")).toBe("2026年1月5日");
  });
});
