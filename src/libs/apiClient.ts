// ブラウザ側から、自分のサイトの API Routes（/api/...）を呼ぶ関数。
// microCMS を直接呼ばないので、API キーはブラウザに渡らない。
import type { Blog, DateInfoContent, Product, ProfileCardType, Tags } from "src/types/types";

const fetchJson = async <T>(path: string): Promise<T> => {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`${path} の取得に失敗しました（${res.status}）`);
  }
  return res.json();
};

export const fetchProfileCard = () => {
  return fetchJson<ProfileCardType>("/api/profile-card");
};

export const fetchTags = () => {
  return fetchJson<Tags>("/api/tags");
};

export const fetchPostDates = () => {
  return fetchJson<DateInfoContent[]>("/api/post-dates");
};

/** month は "2026-12" の形式 */
export const fetchPostsByMonth = (month: string) => {
  return fetchJson<(Blog | Product)[]>(`/api/posts-by-month?${new URLSearchParams({ month })}`);
};

export const fetchSearchResults = (keyword: string) => {
  return fetchJson<(Blog | Product)[]>(`/api/search?${new URLSearchParams({ q: keyword })}`);
};
