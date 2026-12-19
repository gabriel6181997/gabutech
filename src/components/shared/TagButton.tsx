import Link from "next/link";
import type { FC } from "react";

type Props = {
  href: string;
  title: string;
};

export const TagButton: FC<Props> = (props) => {
  return (
    <li className="rounded-2xl px-3 py-1 font-bold text-blue-300 shadow-md transition-colors duration-300 hover:bg-blue-300 hover:text-white">
      <Link href={props.href}>{props.title}</Link>
    </li>
  );
};
