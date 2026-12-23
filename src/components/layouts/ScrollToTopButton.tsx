"use client";

import cc from "classcat";
import { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";

// 先頭近くでは押す意味がないので、これだけスクロールしてから出す
const SHOW_AFTER_PX = 300;

export const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > SHOW_AFTER_PX);
    };

    // 途中の位置で再読み込みしたときも、すぐに正しい状態にする
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      aria-label="ページの先頭へ戻る"
      // 隠しているあいだは、キーボードや読み上げでも選べないようにする
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      onClick={handleClick}
      className={cc([
        // 下のナビゲーションバー（高さ約36px）に重ならないよう、その少し上に置く
        "fixed right-4 bottom-14 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-blue-300 text-blue-900 shadow-[0_4px_12px_rgba(30,58,138,0.3)] transition-all duration-300",
        isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      ])}
    >
      <FiArrowUp className="h-6 w-6" strokeWidth={2.5} />
    </button>
  );
};
