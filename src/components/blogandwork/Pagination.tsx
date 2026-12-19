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
    <ul className="flex gap-3 justify-center mt-16 text-center">
      {range(1, Math.ceil(props.totalCount / PER_PAGE)).map((number, index) => {
        return (
          <li
            key={index}
            className="block w-10 h-10 leading-10 text-center text-blue-300 hover:text-white hover:bg-blue-200 border-2 border-blue-200 transition-colors duration-300"
          >
            {pathname.includes("blog") ? <Link href={`/blog/page/${number}`}>{number}</Link> : null}
            {pathname.includes("work") ? <Link href={`/work/page/${number}`}>{number}</Link> : null}
          </li>
        );
      })}
    </ul>
  );
};
