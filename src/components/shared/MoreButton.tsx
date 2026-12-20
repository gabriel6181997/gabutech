import Link from "next/link";
import type { FC } from "react";

type Props = {
  href: string;
};

export const MoreButton: FC<Props> = (props) => {
  return (
    <Link
      href={props.href}
      className="inline-block rounded-xl bg-white p-3 px-10 py-3 font-bold tracking-widest text-blue-300 shadow-md transition-colors duration-300 hover:bg-blue-300 hover:text-white"
    >
      MORE
    </Link>
  );
};
