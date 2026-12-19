"use client";

import { useEffect, useState } from "react";
import { TagButton } from "src/components/shared/TagButton";
import { fetchTags } from "src/libs/apiClient";
import type { Tags } from "src/types/types";
import { getTagPath } from "src/utils/tagutil";

export const TagCard = () => {
  const [tags, setTags] = useState<Tags>();

  useEffect(() => {
    let isCancelled = false;
    fetchTags()
      .then((data) => {
        if (!isCancelled) setTags(data);
      })
      .catch((e) => {
        console.error("タグのデータを取得できませんでした！", e);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <div>
      <h2 className="font-bold">タグ</h2>
      <ul className="mt-2 flex flex-wrap gap-4 rounded-md border-2 border-blue-200 p-5">
        {tags?.contents.map((tag, index) => {
          return <TagButton key={index} href={getTagPath(tag.tagName)} title={tag.tagName} />;
        })}
      </ul>
    </div>
  );
};
