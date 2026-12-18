import type { Challenge } from './challenge';

export interface ChallengeStage {
  readonly challenge: Challenge;
  readonly attempts: number;
  readonly solved: boolean;
  readonly acceptedText?: string;
}

export interface Session {
  readonly stages: readonly ChallengeStage[];
  readonly currentStageIndex: number;
  /** Unix timestamps in milliseconds. */
  readonly startedAt: number;
  readonly completedAt: number | null;
}
