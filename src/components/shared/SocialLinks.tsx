import cc from "classcat";
import Link from "next/link";
import type { FC } from "react";
import { GitHubSvg } from "src/components/icons/svg/GitHubSvg";
import { LinkedInSvg } from "src/components/icons/svg/LinkedInSvg";

// microCMS に値がないときに使う予備のURL
const DEFAULT_GITHUB_URL = "https://github.com/gabriel6181997";
const DEFAULT_LINKEDIN_URL = "https://www.linkedin.com/in/gabriel6181997/";

type Props = {
  githubUrl?: string;
  linkedInUrl?: string;
  /** 並び全体（ul）に付けるクラス */
  className?: string;
  /** アイコンに付けるクラス */
  iconClassName: string;
};

export const SocialLinks: FC<Props> = (props) => {
  return (
    <ul className={cc(["flex gap-4", props.className])}>
      <li>
        <Link href={props.githubUrl || DEFAULT_GITHUB_URL} aria-label="GitHub">
          <GitHubSvg className={props.iconClassName} />
        </Link>
      </li>
      <li>
        <Link href={props.linkedInUrl || DEFAULT_LINKEDIN_URL} aria-label="LinkedIn">
          <LinkedInSvg className={props.iconClassName} />
        </Link>
      </li>
    </ul>
  );
};
