import cc from "classcat";
import type { FC } from "react";
import type { CareerCategory, CareerChapter, CareerEvent } from "src/components/about/careerChapters";
import { CAREER_CHAPTERS } from "src/components/about/careerChapters";

const CATEGORY_STYLES: Record<CareerCategory, { label: string; className: string }> = {
  learning: { label: "学び", className: "bg-blue-50 text-blue-700" },
  work: { label: "仕事", className: "bg-emerald-50 text-emerald-700" },
  life: { label: "人生", className: "bg-amber-50 text-amber-700" },
  now: { label: "いま", className: "bg-emerald-950 text-emerald-300" },
};

// 凡例には「いま」を出さない（最後の1件にだけ使う特別な分類のため）
const LEGEND_CATEGORIES: CareerCategory[] = ["learning", "work", "life"];

type CategoryBadgeProps = {
  category: CareerCategory;
};

const CategoryBadge: FC<CategoryBadgeProps> = (props) => {
  const style = CATEGORY_STYLES[props.category];

  return (
    <span className={cc(["inline-block rounded-full px-2 py-0.5 text-xs font-bold", style.className])}>
      {style.label}
    </span>
  );
};

type EventItemProps = {
  event: CareerEvent;
};

const EventItem: FC<EventItemProps> = (props) => {
  const isNow = props.event.category === "now";

  return (
    <li className="flex pb-3">
      <p
        className={cc([
          "w-14 shrink-0 pt-4 text-right text-xs leading-5 font-bold tabular-nums md:w-16 md:text-sm",
          isNow ? "text-emerald-700" : "text-gray-600",
        ])}
      >
        {props.event.date}
        {props.event.endDate ? <span className="block whitespace-nowrap">– {props.event.endDate}</span> : null}
      </p>

      {/* 縦線は各行の高さいっぱいに引き、行どうしでつなげて1本の線に見せる */}
      <div className="relative w-8 shrink-0 md:w-10" aria-hidden="true">
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gray-200" />
        <span
          className={cc([
            "absolute top-5 left-1/2 size-2.5 -translate-x-1/2 rounded-full border-2 bg-white",
            isNow ? "border-emerald-600" : "border-gray-400",
          ])}
        />
      </div>

      <div
        className={cc([
          "min-w-0 flex-1 rounded-xl border p-4 md:px-5",
          isNow ? "border-gray-950 bg-gray-950 text-white" : "border-gray-200 bg-white",
        ])}
      >
        <CategoryBadge category={props.event.category} />
        <h4 className="mt-2 font-bold">{props.event.title}</h4>
        <p className={cc(["mt-1 text-sm", isNow ? "text-gray-300" : "text-gray-600"])}>{props.event.description}</p>
      </div>
    </li>
  );
};

type ChapterProps = {
  chapter: CareerChapter;
};

const Chapter: FC<ChapterProps> = (props) => {
  return (
    <section className="mt-12 first:mt-0">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-xs tracking-widest text-gray-500">CHAPTER {props.chapter.number}</span>
        <h3 className="text-lg font-bold md:text-xl">{props.chapter.title}</h3>
        <span className="text-sm text-gray-500">{props.chapter.period}</span>
      </div>

      <ol>
        {props.chapter.events.map((event) => {
          return <EventItem key={`${event.date}-${event.title}`} event={event} />;
        })}
      </ol>
    </section>
  );
};

export const CareerTimeline: FC = () => {
  return (
    <div>
      <p className="text-sm text-gray-600">香港で生まれ、日本でエンジニアになるまでの歩み。</p>

      <ul className="mt-4 mb-12 flex gap-2" aria-label="分類">
        {LEGEND_CATEGORIES.map((category) => {
          return (
            <li key={category}>
              <CategoryBadge category={category} />
            </li>
          );
        })}
      </ul>

      {CAREER_CHAPTERS.map((chapter) => {
        return <Chapter key={chapter.number} chapter={chapter} />;
      })}
    </div>
  );
};
