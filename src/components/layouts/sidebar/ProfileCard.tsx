"use client";

import Image from "next/image";
import { memo, useEffect, useState } from "react";
import { MoreButton } from "src/components/shared/MoreButton";
import { SocialLinks } from "src/components/shared/SocialLinks";
import { fetchProfileCard } from "src/libs/apiClient";
import type { ProfileCardType } from "src/types/types";

export const ProfileCard = memo(() => {
  const [info, setInfo] = useState<ProfileCardType>();

  useEffect(() => {
    let isCancelled = false;
    fetchProfileCard()
      .then((data) => {
        if (!isCancelled) setInfo(data);
      })
      .catch((e) => {
        console.error("ブログ運営者の情報のデータを取得できませんでした！", e);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <div>
      <h2 className="font-bold">プロフィール</h2>
      <div className="mt-2 rounded-md border-2 border-blue-200 p-5 text-center">
        <Image
          className="mx-auto size-[150px] rounded-full object-cover"
          src={info?.profileimage.url ?? "/img/selflogo.png"}
          alt="profile"
          width={150}
          height={150}
        />
        <p className="mt-3 font-bold">ガブリエル</p>
        {/* 肩書きは microCMS で管理する。取得するまでは空にし、高さだけ確保して表示のずれを防ぐ */}
        <p className="mt-1 min-h-5 text-sm">{info?.title}</p>

        <hr className="mx-auto mt-5 h-1 w-24 border-0 border-t-2 border-blue-200" />

        <SocialLinks
          githubUrl={info?.github}
          linkedInUrl={info?.LinkedIn}
          className="mt-5 justify-center"
          iconClassName="block h-6 w-6 fill-current text-gray-400 dark:text-gray-200"
        />

        <div className="mt-4">
          <MoreButton href="/about" />
        </div>
      </div>
    </div>
  );
});

ProfileCard.displayName = "ProfileCard";
