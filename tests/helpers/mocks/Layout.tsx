// ヘッダーやサイドバー（データを取得する）は描画せず、中身だけを表示する Layout
// 使い方: vi.mock("src/components/layouts/Layout", () => import("<相対パス>/helpers/mocks/Layout"));
import type { ReactNode } from "react";

export const Layout = (props: { children: ReactNode }) => {
  return <main>{props.children}</main>;
};
