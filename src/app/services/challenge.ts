import { computed, inject, Injectable, signal } from '@angular/core';
import type { Challenge } from '../models/challenge';
import type { Session } from '../models/session';
import { ChallengeGenerator } from './challenge-generator';

@Injectable({ providedIn: 'root' })
export class ChallengeService {
  private readonly generator = inject(ChallengeGenerator);
  private readonly sessionState = signal<Session | null>(null);
  readonly session = this.sessionState.asReadonly();

  readonly currentStage = computed(() => {
    const session = this.session();
    return session?.stages[session.currentStageIndex] ?? null;
  });

  readonly progress = computed(() => {
    const stages = this.session()?.stages;
    if (!stages?.length) return 0;

    const solved = stages.filter((stage) => stage.solved).length;
    return Math.round((solved / stages.length) * 100);
  });

  readonly isCompleted = computed(() => {
    const session = this.session();
    if (!session) return false;

    const hasCompletionTime = session.completedAt !== null;
    const hasStages = session.stages.length > 0;
    const allStagesSolved = session.stages.every((stage) => stage.solved);

    return hasCompletionTime && hasStages && allStagesSolved;
  });

  readonly canGoPrevious = computed(() => (this.session()?.currentStageIndex ?? 0) > 0);

  startSession(challenges: readonly Challenge[] = this.generator.generate()): void {
    if (challenges.length === 0) {
      throw new Error('A session requires at least one challenge.');
    }

    const stages = challenges.map((challenge) => ({
      challenge,
      attempts: 0,
      solved: false,
    }));

    this.sessionState.set({
      stages,
      currentStageIndex: 0,
      startedAt: Date.now(),
      completedAt: null,
    });
  }
}
