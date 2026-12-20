// コンポーネントのテストの共通設定
import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// テストごとに描画したものを片付ける（Vitest の globals を使っていないので、自動では片付かない）
afterEach(() => {
  cleanup();
});
