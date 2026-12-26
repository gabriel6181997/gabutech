import type { FC } from "react";
import { BiTime } from "react-icons/bi";
import { MdOutlineAutorenew } from "react-icons/md";
import { fixDateFormat } from "src/libs/fixDateFormat";

type Props = {
  publishedAt: string;
  revisedAt: string;
};

// 文字は行の中央よりわずかに下に描かれるので、アイコンも下げて高さをそろえる
const ICON_CLASS_NAME = "relative top-[0.5px] shrink-0";

/** 記事のカードと記事ページで使う、公開日と更新日。同じ日なら公開日だけを出す。上の余白は使う側で決める */
export const PostDates: FC<Props> = (props) => {
  const publishedDate = fixDateFormat(props.publishedAt);
  const revisedDate = fixDateFormat(props.revisedAt);

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-gray-600">
      <p className="flex items-center gap-1">
        <BiTime className={ICON_CLASS_NAME} size="16px" aria-hidden />
        <span>公開</span>
        <time dateTime={props.publishedAt}>{publishedDate}</time>
      </p>
      {revisedDate === publishedDate ? null : (
        <p className="flex items-center gap-1">
          <MdOutlineAutorenew className={ICON_CLASS_NAME} size="16px" aria-hidden />
          <span>更新</span>
          <time dateTime={props.revisedAt}>{revisedDate}</time>
        </p>
      )}
    </div>
  );
};
