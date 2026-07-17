export type GameMode = "atlas" | "word" | "custom";

export type SubMode = "country-state" | "state-district" | null;

export type AILevel = "easy" | "medium" | "smart";

export interface Player {
  id: 1 | 2;
  name: string;
  category: string;
  avatar: string; // Emoji avatar or key
  score: number;
  color: string; // Tailwind class like bg-emerald-500
  textColor: string; // Tailwind class like text-emerald-500
  borderColor: string; // Tailwind class like border-emerald-500
  gradient: string; // Tailwind class like from-emerald-400 to-emerald-600
}

export interface CellState {
  index: number;
  letter: string;
  claimedBy: 1 | 2 | null;
  word?: string;
  fact?: string;
  loading?: boolean;
  country?: string;
  isDecoy?: boolean;
}

export interface KnowledgeItem {
  id: string;
  word: string;
  category: string;
  playerName: string;
  playerAvatar: string;
  playerColor: string;
  fact: string;
  letter: string;
  cellIndex: number;
  turnNumber: number;
}

export interface GameHistory {
  winner: string | null; // Name of winner or 'Draw'
  mode: string;
  player1: { name: string; score: number };
  player2: { name: string; score: number };
  knowledgeCount: number;
  date: string;
}
