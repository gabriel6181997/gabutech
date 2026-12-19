import type { FC } from "react";

type Props = {
  tagName: string;
};

export const Tag: FC<Props> = (props) => {
  return (
    <div className="rounded-xl border-2 border-blue-900 p-2 text-sm font-bold text-blue-900 md:text-base">
      {props.tagName}
    </div>
  );
};
