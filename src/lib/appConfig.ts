export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "69",
  APP_SLUG: "quantdrill",
  APP_NAME: "Quant & Mental Math Speed Drill",
  APP_SHORT_NAME: "QuantDrill",
  APP_TAGLINE: "60-second Zeta-Mac style arithmetic, percentages, expected value, and options mental-math speed drills.",
  CATEGORY: "study",
  DEFAULT_THEME: "terminal-dark" as Theme,
};
