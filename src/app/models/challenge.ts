export interface MathChallenge {
  readonly type: 'math';
  readonly left: number;
  readonly operator: '+' | '-' | '×';
  readonly right: number;
}

export interface TextChallenge {
  readonly type: 'text';
  readonly code: string;
}

export interface ImageOption {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly category: string;
}

export interface ImageChallenge {
  readonly type: 'image';
  readonly targetCategory: string;
  readonly images: readonly ImageOption[];
}

export type Challenge = MathChallenge | TextChallenge | ImageChallenge;
