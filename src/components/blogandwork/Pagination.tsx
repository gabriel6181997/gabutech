import Link from "next/link";
import { useRouter } from "next/router";
import type { FC } from "react";

type Props = {
  totalCount: number;
};

export const Pagination: FC<Props> = (props) => {
  const router = useRouter();
  const pathname = router.pathname;

  const PER_PAGE = 9;

  const range = (start: number, end: number) => {
    return [...Array(end - start + 1)].map((_, i) => {
      return start + i;
    });
  };

  return (
    <ul className="mt-16 flex justify-center gap-3 text-center">
      {range(1, Math.ceil(props.totalCount / PER_PAGE)).map((number, index) => {
        return (
          <li
            key={index}
            className="block h-10 w-10 border-2 border-blue-200 text-center leading-10 text-blue-300 transition-colors duration-300 hover:bg-blue-200 hover:text-white"
          >
            {pathname.includes("blog") ? <Link href={`/blog/page/${number}`}>{number}</Link> : null}
            {pathname.includes("work") ? <Link href={`/work/page/${number}`}>{number}</Link> : null}
          </li>
        );
      })}
    </ul>
  );
};
