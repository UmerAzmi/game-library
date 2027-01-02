export type ItemKind = 'game' | 'app';

export interface CatalogItem {
  id: string;
  title: string;
  shortTitle: string;
  kind: ItemKind;
  tagline: string;
  description: string;
  liveUrl: string;
  repoUrl: string;
  icon: string;
  accentHex: string;
  accentRgb: string;
  accentTextLight: string;
  onAccent: string;
  players: string;
  category: string;
  tags: string[];
  features: string[];
  isOfflinePwa: boolean;
  embeddable: boolean;
  addedDate: string;
}

export interface LibraryPrefs {
  favorites: string[];
  lastPlayed: Record<string, string>;
}
