import type { CatalogItem } from '../types';

/**
 * Add any new game or app here and drop its icon in /public/icons/.
 * Both games and apps automatically show up in the library grid, search, and filters.
 */
export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'undercover-imposter-game',
    title: 'Undercover: The Imposter Game',
    shortTitle: 'Imposter Game',
    kind: 'game',
    tagline: 'Pass-and-play social deduction party game built for a single device.',
    description:
      'Pass the phone around the room: everyone holds to reveal their secret word, except the undercover imposter who has to bluff their way through. Once the round timer rings, vote anonymously or as a group to unmask them.',
    liveUrl: 'https://umerazmi.github.io/undercover-imposter-game/',
    repoUrl: 'https://github.com/UmerAzmi/undercover-imposter-game',
    icon: './icons/imposter.png',
    accentHex: '#f43f5e',
    accentRgb: '244 63 94',
    players: '3-12 players',
    category: 'Party',
    tags: ['Social Deduction', 'Pass & Play', 'Party'],
    features: [
      'Secret Word Reveal - Hold to peek and keep roles hidden',
      'Group & Anonymous Voting - Pick how your group unmasks the imposter',
      'Custom Categories - Built-in word lists plus your own local lists',
      'Round Timer & Audio Cues - Boxing-bell finish when time hits zero',
      'Multi-language Support - English and Dutch word packs',
      'Fully Offline PWA - Everything stays in localStorage with zero accounts',
    ],
    isOfflinePwa: true,
    embeddable: true,
    addedDate: '2026-12-24',
  },
  {
    id: 'blind-buzzer',
    title: 'Blind Buzzer Pro',
    shortTitle: 'Blind Buzzer',
    kind: 'game',
    tagline: 'Installable blind-timing game built on feel, not sight.',
    description:
      'Stop the clock purely on instinct with no ticking numbers to help you. Built with 9 distinct game modes for solo streaks, pass-and-play nights, and head-to-head team battles, all working offline.',
    liveUrl: 'https://umerazmi.github.io/blind-buzzer/',
    repoUrl: 'https://github.com/UmerAzmi/blind-buzzer',
    icon: './icons/blind-buzzer.png',
    accentHex: '#39ff5e',
    accentRgb: '57 255 94',
    players: '1-10 players',
    category: 'Reflex',
    tags: ['Timing', 'Solo & Teams', '9 Modes'],
    features: [
      'Daily Challenge - Global daily target with streak tracking and shareable results',
      'Closest to X - Classic blind timing for Solo, Pass & Play, and Teams',
      'Survival - Endless solo gauntlet with tighter tolerance windows each round',
      'Guess The Time - Estimate a hidden timer run solo or Best of 5 in teams',
      'Build the Time - Stack multiple blind bursts to hit a cumulative target',
      'Match the Time - Hear an audio/LED interval and reproduce it blind',
      'Knockout - Elimination party mode for 3-10 players',
      'Tic Tac Toe - Team X vs Team O 3x3 duel where closest buzzes claim squares',
      'Free Timer - Open blind stopwatch with Lap Stacking and Single Shot modes',
    ],
    isOfflinePwa: true,
    embeddable: true,
    addedDate: '2026-12-24',
  },
];

export const OWNER = {
  name: 'Umer Azmi',
  shortName: 'UA',
  githubUrl: 'https://github.com/UmerAzmi',
  portfolioUrl: 'https://umerazmi.github.io/',
};
