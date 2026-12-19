import { getJstMonthRange, isValidMonth, toJstMonth } from "src/libs/jstMonth";
import { afterEach, describe, expect, it } from "vitest";

describe("toJstMonth", () => {
  const originalTimeZone = process.env.TZ;

  afterEach(() => {
    process.env.TZ = originalTimeZone;
  });

  it('ISO 形式の日時を、0埋めした "YYYY-MM" にする', () => {
    expect(toJstMonth("2026-03-15T03:00:00.000Z")).toBe("2026-03");
  });

  it("UTC では前の月でも、日本時間の月にする", () => {
    // 日本時間 2026年1月1日 5:00 = UTC 2025年12月31日 20:00
    expect(toJstMonth("2025-12-31T20:00:00.000Z")).toBe("2026-01");
    expect(toJstMonth("2025-12-31T14:59:59.999Z")).toBe("2025-12");
  });

  it("実行環境のタイムゾーンに左右されない", () => {
    for (const timeZone of ["UTC", "Asia/Tokyo", "America/Los_Angeles"]) {
      process.env.TZ = timeZone;
      expect(toJstMonth("2025-12-31T20:00:00.000Z")).toBe("2026-01");
    }
  });
});

describe("isValidMonth", () => {
  it('"YYYY-MM" の形式で 01〜12 月なら true', () => {
    expect(isValidMonth("2026-01")).toBe(true);
    expect(isValidMonth("2026-12")).toBe(true);
  });

  it("形式が違う・存在しない月なら false", () => {
    for (const month of ["2026-1", "2026-00", "2026-13", "202612", "2026-12-01", ""]) {
      expect(isValidMonth(month)).toBe(false);
    }
  });
});

describe("getJstMonthRange", () => {
  it("日本時間の月の始まりと、次の月の始まりを UTC で返す", () => {
    expect(getJstMonthRange("2026-03")).toEqual({
      start: "2026-02-28T15:00:00.000Z",
      end: "2026-03-31T15:00:00.000Z",
    });
  });

  it("12月は翌年の1月1日までにする", () => {
    expect(getJstMonthRange("2026-12")).toEqual({
      start: "2026-11-30T15:00:00.000Z",
      end: "2026-12-31T15:00:00.000Z",
    });
  });

  it("正しい年月でなければ例外を投げる", () => {
    expect(() => {
      return getJstMonthRange("2026-13");
    }).toThrow();
  });
});
