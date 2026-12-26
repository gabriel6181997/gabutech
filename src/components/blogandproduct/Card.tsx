import Image from "next/image";
import Link from "next/link";
import type { FC } from "react";
import { PostDates } from "src/components/blogandproduct/PostDates";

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
          <div className="mt-1">
            <PostDates publishedAt={props.publishedAt} revisedAt={props.revisedAt} />
          </div>
        </div>
      </Link>
    </li>
  );
};
