
export interface PromptResult {
  style: string;
  lyrics: string;
  title: string;
  tags: string[];
  description: string;
}

export interface GenreOption {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
