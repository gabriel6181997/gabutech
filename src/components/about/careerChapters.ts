export type CareerCategory = "learning" | "work" | "life" | "now";

export type CareerEvent = {
  category: CareerCategory;
  date: string;
  endDate?: string;
  title: string;
  description: string;
};

export type CareerChapter = {
  number: string;
  title: string;
  period: string;
  events: CareerEvent[];
};

export const CAREER_CHAPTERS: CareerChapter[] = [
  {
    number: "01",
    title: "香港で、日本と出会う",
    period: "1997 — 2020",
    events: [
      { category: "life", date: "1997.6", title: "香港で生まれる", description: "1997年6月18日、香港で誕生。" },
      {
        category: "learning",
        date: "2013.9",
        title: "日本語の勉強をスタート",
        description: "Superflyがきっかけで日本を好きになり、日本語の勉強を始める。",
      },
      {
        category: "learning",
        date: "2015.9",
        title: "香港中文大学 日本研究学科へ入学",
        description: "日本語をさらに磨くため入学。日本のファンダムカルチャーや集団意識を研究。",
      },
      {
        category: "learning",
        date: "2017.9",
        endDate: "2018.8",
        title: "早稲田大学 商学部へ交換留学",
        description: "副専攻の総合ビジネスを深めるため1年間留学。組織行動論や貿易慣習論を学ぶ。",
      },
      {
        category: "life",
        date: "2019.7",
        title: "大学を卒業、日本企業から内定",
        description: "日本での就活と並行して単位を取得し、香川のEC運営企業から内定。",
      },
      {
        category: "life",
        date: "2020.1",
        title: "就労ビザの申請が通らず、休養へ",
        description: "在留資格認定証明書の申請に2度失敗し、2ヶ月ほど休養に専念。",
      },
    ],
  },
  {
    number: "02",
    title: "文系から、エンジニアへ",
    period: "2021 — 2024",
    events: [
      {
        category: "work",
        date: "2021.8",
        title: "Datumixで長期インターン",
        description: "物流倉庫分析アプリのフロントエンドをサブリーダーとして担当。",
      },
      {
        category: "learning",
        date: "2022.4",
        title: "NAIST 修士課程へ入学",
        description: "情報科学をアルゴリズムなどの基礎から学び直す。",
      },
      {
        category: "work",
        date: "2022.8",
        endDate: "2023.9",
        title: "マネーフォワード・STORESなどでインターン",
        description: "会計SaaSやECプラットフォームの開発に、フロントからバックエンドまで携わる。",
      },
      {
        category: "learning",
        date: "2024.3",
        title: "NAIST 修士課程を修了",
        description: "Pythonライブラリの更新に伴うコードの難易度の変化を研究。",
      },
    ],
  },
  {
    number: "03",
    title: "プロダクトをつくる",
    period: "2024 — NOW",
    events: [
      {
        category: "work",
        date: "2024.4",
        title: "LINEヤフーに入社",
        description: "ヤフーショッピングで、生成AIを使った商品レコメンド機能を開発。",
      },
      {
        category: "work",
        date: "2025.4",
        title: "安全対策部でチームリーダーに",
        description: "審査業務を自動化し、1日の処理件数を約20件から約2,000件に。",
      },
      {
        category: "life",
        date: "2026.6",
        title: "LINEヤフーを退職",
        description: "次のプロダクトに向けて、新しい一歩へ。",
      },
      {
        category: "now",
        date: "NOW",
        title: "AI × ソフトウェアエンジニアとして",
        description: "AIを活用した開発と発信を続けながら、次のプロダクトに挑戦中。",
      },
    ],
  },
];
