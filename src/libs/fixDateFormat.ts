// サーバー（Vercel は UTC）でもブラウザでも同じ日付になるように、日本時間で計算する
const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "long",
  day: "numeric",
});

/** ISO 形式の日時を、日本時間の「YYYY年M月D日」にする */
export const fixDateFormat = (publishedAt: string) => {
  return dateFormatter.format(new Date(publishedAt));
};
