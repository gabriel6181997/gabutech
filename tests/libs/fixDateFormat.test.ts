import { fixDateFormat } from "src/libs/fixDateFormat";
import { afterEach, describe, expect, it } from "vitest";

describe("fixDateFormat", () => {
  const originalTimeZone = process.env.TZ;

  afterEach(() => {
    process.env.TZ = originalTimeZone;
  });

  it("ISO 形式の日時を「YYYY年M月D日」にする", () => {
    expect(fixDateFormat("2026-12-19T03:00:00.000Z")).toBe("2026年12月19日");
  });

  it("月と日を0埋めしない", () => {
    expect(fixDateFormat("2026-01-05T03:00:00.000Z")).toBe("2026年1月5日");
  });

  it("UTC では前日でも、日本時間の日付にする", () => {
    // 日本時間 2026年1月1日 5:00 = UTC 2025年12月31日 20:00
    expect(fixDateFormat("2025-12-31T20:00:00.000Z")).toBe("2026年1月1日");
  });

  it("日本時間の 0:00 ちょうどは、その日の日付にする", () => {
    // 日本時間 2026年3月1日 0:00 = UTC 2026年2月28日 15:00
    expect(fixDateFormat("2026-02-28T15:00:00.000Z")).toBe("2026年3月1日");
    expect(fixDateFormat("2026-02-28T14:59:59.999Z")).toBe("2026年2月28日");
  });

  it("実行環境のタイムゾーンに左右されない", () => {
    for (const timeZone of ["UTC", "Asia/Tokyo", "America/Los_Angeles"]) {
      process.env.TZ = timeZone;
      expect(fixDateFormat("2025-12-31T20:00:00.000Z")).toBe("2026年1月1日");
    }
  });
});
