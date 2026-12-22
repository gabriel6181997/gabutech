// ブラウザ側からも読み込むので、microCMS のクライアント（API キー）に依存させないこと

export const SITE_URL = "https://gabutech.vercel.app";

export const SITE_NAME = "Gabutech";

export const SITE_DESCRIPTION = "ガブリエルの自己紹介・ブログ・プロダクト紹介のまとめサイト";

export const TWITTER_HANDLE = "@gabu_ITengineer";

/** サイト全体の OGP 画像。Slack や X は相対パスを読めないので、絶対 URL にする */
export const DEFAULT_OG_IMAGE_URL = `${SITE_URL}/img/logo.png`;
