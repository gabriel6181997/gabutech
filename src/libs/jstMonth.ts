// アーカイブの月は日本時間で数える。
// ブラウザ側からも読み込むので、microCMS のクライアント（API キー）に依存させないこと。

/** 日本時間は UTC+9（サマータイムはない） */
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** ISO 形式の日時を、日本時間の "2026-12" の形式にする */
export const toJstMonth = (isoDate: string) => {
  return new Date(Date.parse(isoDate) + JST_OFFSET_MS).toISOString().slice(0, 7);
};

/** "2026-12" が正しい年月かどうか */
export const isValidMonth = (month: string) => {
  return MONTH_PATTERN.test(month);
};

/**
 * "2026-12" から、日本時間のその月の始まりと、次の月の始まりを ISO 形式（UTC）で返す。
 * 正しい年月でなければ例外を投げる。
 */
export const getJstMonthRange = (month: string) => {
  const match = MONTH_PATTERN.exec(month);
  if (!match) {
    throw new Error(`month must be in YYYY-MM format: ${month}`);
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;

  return {
    start: new Date(Date.UTC(year, monthIndex, 1) - JST_OFFSET_MS).toISOString(),
    // 12月のときは Date.UTC が翌年の1月にしてくれる
    end: new Date(Date.UTC(year, monthIndex + 1, 1) - JST_OFFSET_MS).toISOString(),
  };
};
