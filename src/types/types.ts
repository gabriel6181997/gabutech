export type Image = {
  url: string;
  height: number;
  width: number;
};

export type Blog = {
  category?: {
    createdAt: string;
    id: string;
    name: string;
    publishedAt: string;
    revisedAt: string;
    updatedAt: string;
  };
  tags?: Tag[];
  image: Image;
  // 本文が空の記事では、microCMS はこのフィールドを返さない
  content?: string;
  createdAt: string;
  id: string;
  isProduct: boolean;
  publishedAt: string;
  revisedAt: string;
  title: string;
  updatedAt: string;
};

export type Blogs = {
  contents: Blog[];
  limit: number;
  offset: number;
  totalCount: number;
};

/** 記事のカードに出す項目だけの記事。検索結果・月別・タグ別の一覧で使う */
export type PostSummary = Pick<Blog, "id" | "title" | "image" | "publishedAt" | "revisedAt" | "isProduct">;

export type PostSummaries = {
  contents: PostSummary[];
  limit: number;
  offset: number;
  totalCount: number;
};

export type Top = {
  createdAt: string;
  publishedAt: string;
  revisedAt: string;
  aboutdescription: string;
  catchcopy: string;
  fieldId: string;
  firstviewimage: Image;
  selfportrait: Image;
  title: string;
  githublink: string;
  linkedInlink: string;
};

export type AboutType = {
  conclusion: string;
  fieldId: string;
  shortdescription: string;
  skill: string;
  thumbnail: Image;
  createdAt: string;
  publishedAt: string;
  revisedAt: string;
  updatedAt: string;
};

export type TableOfContent = {
  id: string;
  level: string;
  text: string;
};

export type TableOfContentsType = TableOfContent[];

export type Tags = {
  contents: Tag[];
  limit: number;
  offset: number;
  totalCount: number;
};

export type Tag = {
  createdAt: string;
  id: string;
  publishedAt: string;
  revisedAt: string;
  tagName: string;
  updatedAt: string;
};

export type ProfileCardType = {
  createdAt: string;
  github: string;
  profileimage: Image;
  publishedAt: string;
  revisedAt: string;
  // 名前の下に出す肩書き
  title: string;
  // microCMS のフィールドIDに合わせているため
  // eslint-disable-next-line @typescript-eslint/naming-convention
  LinkedIn: string;
  updatedAt: string;
};

export type PrivacyType = {
  content: string;
  createdAt: string;
  publishedAt: string;
  revisedAt: string;
  updatedAt: string;
};

export type DisclaimerType = {
  content: string;
  createdAt: string;
  publishedAt: string;
  revisedAt: string;
  updatedAt: string;
};

export type DateInfo = {
  contents: DateInfoContent[];
  limit: number;
  offset: number;
  totalCount: number;
};

export type DateInfoContent = {
  id: string;
  publishedAt: string;
};

export type SitemapPosts = {
  contents: SitemapPost[];
  limit: number;
  offset: number;
  totalCount: number;
};

export type SitemapPost = {
  id: string;
  revisedAt: string;
};

export type Product = {
  // 本文が空の記事では、microCMS はこのフィールドを返さない
  content?: string;
  createdAt: string;
  id: string;
  isProduct: boolean;
  image: Image;
  publishedAt: string;
  revisedAt: string;
  tags?: Tag[];
  title: string;
  updatedAt: string;
};

export type Products = {
  contents: Product[];
  limit: number;
  offset: number;
  totalCount: number;
};
