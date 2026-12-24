import Image from "next/image";
import Link from "next/link";
import type { FC } from "react";
import { BiTime } from "react-icons/bi";
import { MdOutlineAutorenew } from "react-icons/md";
import { fixDateFormat } from "src/libs/fixDateFormat";

type Props = {
  href: string;
  image: string;
  title: string;
  publishedAt: string;
  revisedAt: string;
};

export const Card: FC<Props> = (props) => {
  return (
    <li className="mx-auto max-w-[250px] rounded-[10px] bg-white shadow-md md:mx-0">
      <Link href={props.href}>
        {/* 画像の縦横比がばらばらでも高さがそろうよう、16:9 の枠に切り抜く */}
        <Image
          src={props.image}
          alt={props.title}
          width={250}
          height={141}
          className="aspect-video w-[250px] rounded-t-[10px] object-cover"
        />
        <div className="pb-2 pl-3">
          <h3 className="font-bold">{props.title}</h3>
          <div className="flex items-center pt-1">
            <BiTime className="pr-1 text-gray-600" />
            <p className="text-sm">{fixDateFormat(props.publishedAt)}</p>
          </div>
          <div className="flex items-center pt-1">
            <MdOutlineAutorenew className="pr-1 text-gray-600" />
            <p className="text-sm">{fixDateFormat(props.revisedAt)}</p>
          </div>
        </div>
      </Link>
    </li>
  );
};
