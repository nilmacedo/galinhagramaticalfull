export interface Question {
  id: string;
  sentence: string;
  options: [string, string]; // [Option A, Option B]
  correctIndex: number; // 0 or 1
  explanation: string;
}

export enum GameState {
  MENU,
  LOADING,
  PLAYING,
  GAME_OVER,
  VICTORY,
  SHOP
}

export interface GameConfig {
  speed: number;
  spawnRate: number;
}

export type Lane = 0 | 1; // 0 = Top, 1 = Bottom

export type EvolutionStage = 'CHICK' | 'HEN' | 'ROOSTER';

export type SkinType = 'DEFAULT' | 'CYBER' | 'NINJA' | 'ZOMBIE' | 'BLUE' | 'RED' | 'GOLD';

export interface PlayerCustomization {
  skin: SkinType;
  hasShield: boolean; // Protects against 1 hit
  hasSlowMo: boolean; // Reduces max speed cap
  doubleCoins: boolean; // Multiplies earned coins by 2
  headStart: boolean; // Starts with 10 points
}

export interface ShopItem {
  id: string;
  name: string;
  type: 'SKIN' | 'BUFF';
  cost: number; // In Coins
  value: any;
  description: string;
}