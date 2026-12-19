import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useEffect, useState } from "react";
import { GitHubSvg } from "src/components/icons/svg/GitHubSvg";
import { LinkedInSvg } from "src/components/icons/svg/LinkedInSvg";
import { MoreButton } from "src/components/shared/MoreButton";
import { client } from "src/libs/client";
import type { ProfileCardType } from "src/types/types";

export const ProfileCard = memo(() => {
  const [info, setInfo] = useState<ProfileCardType>();

  const getInfo = useCallback(async () => {
    try {
      const res: ProfileCardType = await client.get({ endpoint: "profilecard" });
      setInfo(res);
    } catch {
      throw new Error(`ブログ運営者の情報のデータを取得できませんでした！`);
    }
  }, []);

  useEffect(() => {
    getInfo();
  }, [getInfo]);

  return (
    <div>
      <h2 className="font-bold">プロフィール</h2>
      <div className="mt-2 rounded-md border-2 border-blue-200 p-5 text-center">
        {info?.profileimage.url ? (
          <Image className="rounded-full" src={info?.profileimage.url} alt="profile" width={150} height={150} />
        ) : (
          <Image className="rounded-full" src="/public/img/selflogo.png" alt="profile" width={150} height={150} />
        )}
        <p className="mt-3 font-bold">ガブリエル</p>
        <p className="mt-1 text-sm">NAIST M1生・越境駆け出しエンジニア</p>

        <hr className="mx-auto mt-5 h-1 w-24 border-0 border-t-2 border-blue-200" />

        <div className="mt-5 flex justify-center gap-4">
          {info?.github ? (
            <Link href={info?.github}>
              <GitHubSvg className="block h-6 w-6 fill-current text-gray-400 dark:text-gray-200" />
            </Link>
          ) : (
            <Link href="https://github.com/gabriel6181997?tab=repositories">
              <GitHubSvg className="block h-6 w-6 fill-current text-gray-400 dark:text-gray-200" />
            </Link>
          )}

          {info?.LinkedIn ? (
            <Link href={info?.LinkedIn}>
              <LinkedInSvg className="block h-6 w-6 fill-current text-gray-400 dark:text-gray-200" />
            </Link>
          ) : (
            <Link href="https://www.linkedin.com/in/gabriel6181997/">
              <LinkedInSvg className="block h-6 w-6 fill-current text-gray-400 dark:text-gray-200" />
            </Link>
          )}
        </div>

        <div className="mt-4">
          <MoreButton href="/about" />
        </div>
      </div>
    </div>
  );
});

ProfileCard.displayName = "ProfileCard";
