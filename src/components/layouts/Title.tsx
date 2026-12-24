import cc from "classcat";
import type { FC, ReactNode } from "react";

type Props = {
  bigTitle?: boolean;
  className?: string;
  children: ReactNode;
  variant: "underlined" | "box";
};

export const Title: FC<Props> = (props) => {
  const className = cc([
    props.className,
    "font-bold",
    {
      "p-3 bg-blue-200 border-l-4 border-blue-900": props.variant === "box",
      // 下線の幅を文字の幅に合わせる。幅を固定すると、文字が長いときに下線が途中で切れる
      "mx-auto w-fit border-b-4 border-blue-900": props.variant === "underlined",
    },
  ]);

  return (
    <>
      {props.bigTitle ? (
        <h1 className={className}>{props.children}</h1>
      ) : (
        <h2 className={className}>{props.children}</h2>
      )}
    </>
  );
};
