import Link from "next/link";
import type { FC } from "react";

type Props = {
  href: string;
};

export const MoreButton: FC<Props> = (props) => {
  return (
    <Link
      href={props.href}
      className="inline-block p-3 py-3 px-10 font-bold tracking-widest text-blue-300 hover:text-white bg-white hover:bg-blue-300 rounded-xl shadow-md transition-colors duration-300"
    >
      MORE
    </Link>
  );
};
