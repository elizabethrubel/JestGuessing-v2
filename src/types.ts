export type MediaType =
  | 'movies'
  | 'tv'
  | 'animation'
  | 'anime'
  | 'games'
  | 'comics'
  | 'books'
  | 'real_world';

export interface Character {
  name: string;
  wikiSlug: string;
  hint: string;
  imageUrl?: string;
  origin?: string;
  mediaType?: MediaType;
  assignedPlayerId?: string;
}

export interface CandidateCommonality {
  id: number;
  trait: string;
  formattedName: string;
  breadth?: 'broad' | 'medium';
}

export interface ThemePack {
  id: string;
  name: string;
  characters: Character[];
  commonalityId?: number;
}

export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  score: number;
  assignedCharacter?: Character;
  hasGuessedCorrectly?: boolean;
}

export type GameStage = 
  | 'landing'
  | 'setup'
  | 'commonality_selection'
  | 'theme_reveal'
  | 'privacy_interstitial'
  | 'active_turn'
  | 'round_hub'
  | 'last_turn_interstitial'
  | 'scoreboard';


export interface GameState {
  players: Player[];
  activeTheme: ThemePack | null;
  roundNumber: number;
  activePlayerIndex: number;
  stage: GameStage;
  // Last Turn mechanics (first to guess triggers last turn for everyone else)
  isLastTurnRound: boolean;
  lastTurnTriggerPlayerId: string | null;
  lastTurnRemainingPlayerIds: string[];
  turnNumber: number;
}
