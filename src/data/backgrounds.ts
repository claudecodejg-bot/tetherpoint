// Local background images. Files live in public/bg/ and are served from
// import.meta.env.BASE_URL (works in dev at "/" and on GH Pages at "/tetherpoint/").
// Bundled with the site so the page renders even on networks that block Unsplash.

const bg = (file: string) => `${import.meta.env.BASE_URL}bg/${file}`;

export const BACKGROUNDS = {
  gate: bg('gate.jpg'),
  layout: bg('layout.jpg'),
  dashboard: bg('dashboard.jpg'),
  investments: bg('investments.jpg'),
  portfolio: bg('portfolio.jpg'),
  investmentDetail: bg('investmentDetail.jpg'),
  ideas: bg('ideas.jpg'),
  ideaDetail: bg('ideaDetail.jpg'),
  news: bg('news.jpg'),
} as const;

export type BackgroundKey = keyof typeof BACKGROUNDS;
