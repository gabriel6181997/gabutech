"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchPostDates } from "src/libs/apiClient";
import { toJstMonth } from "src/libs/jstMonth";
import type { DateInfoContent } from "src/types/types";

export const ArchiveCard = () => {
  const [postInfo, setPostInfo] = useState<DateInfoContent[]>([]);

  useEffect(() => {
    let isCancelled = false;
    fetchPostDates()
      .then((data) => {
        if (!isCancelled) setPostInfo(data);
      })
      .catch((e) => {
        console.error("記事の情報を取得できませんでした！", e);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  const postDate = postInfo.map((post) => {
    return toJstMonth(post.publishedAt);
  });

  const extractedPostDate = postDate?.filter((x, i, self) => {
    return self.indexOf(x) === i;
  });

  return (
    <div>
      <h2 className="font-bold">アーカイブ</h2>
      <ul className="mt-2 rounded-md border-2 border-blue-200">
        {extractedPostDate?.map((date, index) => {
          return (
            <li
              key={index}
              className="border-b-2 border-blue-200 p-3 transition-colors duration-300 last:border-b-0 hover:text-blue-300"
            >
              <Link href={{ pathname: "/archive", query: { publishedAt: date } }}>&gt; {date}</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
