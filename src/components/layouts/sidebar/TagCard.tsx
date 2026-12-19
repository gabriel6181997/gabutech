import { useEffect, useState } from "react";
import { TagButton } from "src/components/shared/TagButton";
import { client } from "src/libs/client";
import type { Tags } from "src/types/types";

const fetchTags = async (): Promise<Tags> => {
  try {
    return await client.get({ endpoint: "tags" });
  } catch {
    throw new Error(`タグのデータを取得できませんでした！`);
  }
};

export const TagCard = () => {
  const [tags, setTags] = useState<Tags>();

  useEffect(() => {
    let isCancelled = false;
    fetchTags().then((data) => {
      if (!isCancelled) setTags(data);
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
          return <TagButton key={index} href={`/tag/${tag.tagName}`} title={tag.tagName} />;
        })}
      </ul>
    </div>
  );
};
