// Curated luxury / island / wealth imagery. Swap freely — any HTTPS image URL works.
// Unsplash direct URLs chosen for moody golden-hour tones that blend with the forest+camel palette.

const UNSPLASH = (id: string, w = 2000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const BACKGROUNDS = {
  // Full-bleed entry moment — aerial ocean with a luxury yacht.
  gate: UNSPLASH('1540541338287-41700207dee6', 2400),

  // Subtle layer behind all pages — calm ocean horizon at dusk.
  layout: UNSPLASH('1518837695005-2083093ee35b', 2000),

  // Per-page hero images. Each gets the gradient+grid overlays on top.
  dashboard: UNSPLASH('1507525428034-b723cf961d3e', 2000),     // aerial tropical coastline
  investments: UNSPLASH('1464822759023-fed622ff2c3b', 2000),   // mountain light / alpine wealth
  portfolio: UNSPLASH('1618219740975-d40978bb7378', 2000),     // marble + gold architectural
  investmentDetail: UNSPLASH('1506929562872-bb421503ef21', 2000), // turquoise cove
  ideas: UNSPLASH('1505761671935-60b3a7427bad', 2000),         // open ocean horizon
  ideaDetail: UNSPLASH('1534430480872-3498386e7856', 2000),    // golden hour palm silhouettes
  news: UNSPLASH('1526304640581-d334cdbbf45e', 2000),          // old books / library warmth
} as const;

export type BackgroundKey = keyof typeof BACKGROUNDS;
