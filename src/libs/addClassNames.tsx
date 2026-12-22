import type { CheerioAPI } from "cheerio";
import * as cheerio from "cheerio";
import hljs from "highlight.js";

export const addClassNames = ($: CheerioAPI) => {
  $("h2").each((_, element) => {
    $(element).addClass("text-2xl p-3 bg-blue-200 border-l-4 border-blue-900 font-bold mb-4");
  });

  $("h3").each((_, element) => {
    $(element).addClass("text-blue-900 text-xl border-b-2 border-blue-900 font-bold mb-4");
  });

  $("h4").each((_, element) => {
    $(element).addClass("text-blue-900 underline font-bold mb-4");
  });

  $("h5").each((_, element) => {
    $(element).addClass("text-blue-900 underline font-bold mb-4");
  });

  // リッチエディタはセルの中身も <p> で囲むので、セルの中には余白を付けない（行の高さがばらつくため）
  $("p")
    .not("th p, td p")
    .each((_, element) => {
      $(element).addClass("mb-4");
    });

  // ブラウザと Tailwind CSS の初期スタイルではテーブルに枠線が出ないので、ここで付ける
  $("table").each((_, element) => {
    $(element).addClass("w-full border-collapse").wrap('<div class="mb-4 overflow-x-auto"></div>');
  });

  // 列が細くなりすぎないよう幅の下限を決め、収まらない分は横スクロールにする
  $("th").each((_, element) => {
    $(element).addClass("min-w-36 border border-gray-300 bg-blue-50 px-3 py-2 text-left font-bold");
  });

  $("td").each((_, element) => {
    $(element).addClass("min-w-36 border border-gray-300 px-3 py-2 align-top");
  });

  $("ul").each((_, element) => {
    $(element).addClass(
      "py-4 px-8 m-4 bg-blue-50 border border-black border-dashed list-disc dark:bg-gray-800 dark:border-white",
    );
  });

  $("pre").each((_, element) => {
    $(element).addClass("hljs block bg-blue-100 rounded-xs overflow-x-auto");
  });

  $("pre code").each((_, element) => {
    const result = hljs.highlightAuto($(element).text());
    $(element).html(result.value);
    $(element).addClass("p-2 block");
  });

  return $;
};

/** microCMS のリッチエディタの HTML に表示用のクラスを付けて返す */
export const toStyledHtml = (html: string) => {
  return addClassNames(cheerio.load(html)).html();
};
