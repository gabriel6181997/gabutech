import type { CheerioAPI } from "cheerio";
import * as cheerio from "cheerio";
import hljs from "highlight.js";
import { sanitizeHtml } from "src/libs/sanitizeHtml";

export const addClassNames = ($: CheerioAPI) => {
  $("h2").each((_, element) => {
    $(element).addClass("text-xl md:text-2xl p-3 bg-blue-200 border-l-4 border-blue-900 font-bold mb-4");
  });

  $("h3").each((_, element) => {
    $(element).addClass("text-blue-900 text-lg md:text-xl border-b-2 border-blue-900 font-bold mb-4");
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

  // 入れ子の箇条書きまで枠で囲むと枠が二重になるので、枠を付けるのは一番外側だけにする
  $("ul")
    .not("li ul")
    .each((_, element) => {
      $(element).addClass("py-4 px-8 m-4 bg-blue-50 border border-black border-dashed list-disc");
    });

  $("li ul").each((_, element) => {
    $(element).addClass("mt-1 pl-6 list-[circle]");
  });

  // Tailwind CSS の初期スタイルがリストの番号を消すので、ここで表示し直す
  $("ol")
    .not("li ol")
    .each((_, element) => {
      $(element).addClass("mb-4 pl-8 list-decimal");
    });

  $("li ol").each((_, element) => {
    $(element).addClass("mt-1 pl-6 list-decimal");
  });

  // 文字の色分けは globals.css の .hljs-* で付ける。ここでは背景と余白だけを決める
  $("pre").each((_, element) => {
    $(element).addClass("hljs block mb-4 bg-[#1e2433] rounded-md overflow-x-auto");
  });

  $("pre code").each((_, element) => {
    // microCMS は選んだ言語を language-xxx のクラスで渡す。自動判定はよく外れるので、指定があればそれを使う
    const text = $(element).text();
    const language = $(element)
      .attr("class")
      ?.match(/language-(\S+)/)?.[1];
    const result =
      language && hljs.getLanguage(language) ? hljs.highlight(text, { language }) : hljs.highlightAuto(text);
    $(element).html(result.value);
    $(element).addClass("block px-5 py-4 font-mono text-sm leading-relaxed");
  });

  // コードブロックの中の code は上で整えるので、文中のコードだけを対象にする
  $("code")
    .not("pre code")
    .each((_, element) => {
      $(element).addClass("rounded bg-[rgba(33,90,160,0.07)] px-1.5 py-0.5 font-mono text-[0.85em] text-gray-800");
    });

  // globals.css でリンクの色と下線を消しているので、本文のリンクだけ見分けられるようにする。
  // 長い URL がはみ出さないよう、途中で折り返せるようにもする
  $("a").each((_, element) => {
    $(element).addClass("text-[#0f83fd] underline underline-offset-2 break-words hover:no-underline");
  });

  return $;
};

/** microCMS のリッチエディタの HTML を無害化し、表示用のクラスを付けて返す */
export const toStyledHtml = (html: string) => {
  return addClassNames(cheerio.load(sanitizeHtml(html))).html();
};
