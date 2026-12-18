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

export function getCurrentStage(session: Session | null): ChallengeStage | null {
  if (!session) return null;

  return session.stages[session.currentStageIndex] ?? null;
}

export function getSessionProgress(session: Session | null): number {
  const stages = session?.stages;
  if (!stages?.length) return 0;

  const solvedCount = stages.filter((stage) => stage.solved).length;

  return Math.round((solvedCount / stages.length) * 100);
}

export function isSessionComplete(session: Session | null): boolean {
  if (!session) return false;

  const hasCompletionTime = session.completedAt !== null;
  const hasStages = session.stages.length > 0;
  const allStagesSolved = session.stages.every((stage) => stage.solved);

  return hasCompletionTime && hasStages && allStagesSolved;
}

export function hasPreviousStage(session: Session | null): boolean {
  return (session?.currentStageIndex ?? 0) > 0;
}

export function isLastStage(session: Session | null): boolean {
  if (!session || session.stages.length === 0) return false;

  const lastStageIndex = session.stages.length - 1;

  return session.currentStageIndex === lastStageIndex;
}

export function canAdvanceSession(session: Session): boolean {
  const stage = getCurrentStage(session);

  return stage?.solved === true && !isSessionComplete(session);
}
