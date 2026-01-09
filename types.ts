
export interface Piece {
  id: number;
  row: number;
  col: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isCorrect: boolean;
  zIndex: number;
}

export type ImageSize = '1K' | '2K' | '4K';

export interface GameState {
  image: string | null;
  gridSize: number;
  pieces: Piece[];
  isSolved: boolean;
  isLoading: boolean;
  statusMessage: string;
}
