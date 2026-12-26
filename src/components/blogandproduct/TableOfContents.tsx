import type { FC } from "react";
import type { TableOfContentsType } from "src/types/types";

type Props = {
  tableOfContents: TableOfContentsType;
};

export const TableOfContents: FC<Props> = (props) => {
  return (
    <ul className="mx-auto rounded-md border border-blue-200 p-4 md:w-1/2">
      {props.tableOfContents.map((contents, index) => {
        return (
          <li className="ml-4 list-disc py-1" key={index}>
            <a className="text-blue-500 underline" href={`#${contents.id}`}>
              {contents.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
};
