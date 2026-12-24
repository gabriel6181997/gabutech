import Link from "next/link";
import type { FC } from "react";
import { POSTS_PER_PAGE } from "src/utils/postutil";

type Props = {
  totalCount: number;
  /** "/blog" や "/product" など、一覧ページのURL */
  basePath: string;
};

export const Pagination: FC<Props> = (props) => {
  const pageCount = Math.ceil(props.totalCount / POSTS_PER_PAGE);

  return (
    <ul className="mt-16 flex justify-center gap-3 text-center">
      {[...Array(pageCount)].map((_, i) => {
        const page = i + 1;
        return (
          <li
            key={page}
            className="block h-10 w-10 border-2 border-blue-200 text-center leading-10 text-blue-300 transition-colors duration-300 hover:bg-blue-200 hover:text-white"
          >
            <Link href={`${props.basePath}/page/${page}`}>{page}</Link>
          </li>
        );
      })}
    </ul>
  );
};
