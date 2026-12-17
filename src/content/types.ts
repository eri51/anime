export type TitleFormat = "ТВ-сериал" | "фильм" | "манга";
export type TitleStatus = "exhibit" | "soon";

export type CoverMotif = "eva" | "frieren" | "steins" | "aot" | "bebop" | "monster";

export type PortraitId =
  | "shinji"
  | "asuka"
  | "rei"
  | "misato"
  | "kaworu"
  | "frieren"
  | "fern"
  | "stark";

export type TitleTheme = {
  bg: string;
  ink: string;
  accent: string;
  accent2: string;
  surface: string;
  muted: string;
};

export type RatingAxis = {
  label: string;
  value: number;
};

export type Character = {
  id: string;
  name: string;
  originalName: string;
  role: string;
  spec: string;
  accent: string;
  quote: string;
  note: string;
  portrait: PortraitId;
};

export type Title = {
  slug: string;
  /** Позиция на полке. */
  order: number;
  status: TitleStatus;
  title: string;
  original: string;
  romaji: string;
  year: number;
  format: TitleFormat;
  episodes: string;
  logline: string;
  tags: string[];
  rating: {
    score: number;
    headline: string;
    note: string;
    finishedAt: string;
    axes: RatingAxis[];
  };
  theme: TitleTheme;
  motif: CoverMotif;
  characters: Character[];
};
