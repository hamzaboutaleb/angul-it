import { computed, inject, Injectable, signal } from '@angular/core';
import type { Challenge } from '../models/challenge';
import {
  canAdvanceSession,
  getCurrentStage,
  getSessionProgress,
  hasPreviousStage,
  isSessionComplete,
  type Session,
} from '../models/session';
import { ChallengeGenerator } from './challenge-generator';
import { checkAnswer, type Answer } from './check-answer';
import { SessionStorage } from './session-storage';

@Injectable({ providedIn: 'root' })
export class ChallengeService {
  private readonly generator = inject(ChallengeGenerator);
  private readonly storage = inject(SessionStorage);
  private readonly sessionState = signal<Session | null>(this.storage.load());

  readonly session = this.sessionState.asReadonly();

  readonly currentStage = computed(() => getCurrentStage(this.session()));
  readonly progress = computed(() => getSessionProgress(this.session()));
  readonly isCompleted = computed(() => isSessionComplete(this.session()));

  readonly canGoPrevious = computed(() => hasPreviousStage(this.session()));

  startSession(challenges: readonly Challenge[] = this.generator.generate()): void {
    if (challenges.length === 0) {
      throw new Error('A session requires at least one challenge.');
    }

    const stages = challenges.map((challenge) => ({
      challenge,
      attempts: 0,
      solved: false,
    }));

    this.updateSession({
      stages,
      currentStageIndex: 0,
      startedAt: Date.now(),
      completedAt: null,
    });
  }

  previousStage(): void {
    const session = this.session();

    if (!session || !this.canGoPrevious() || this.isCompleted()) return;

    this.updateSession({ ...session, currentStageIndex: session.currentStageIndex - 1 });
  }

  submitAnswer(answer: Answer): boolean {
    const session = this.session();
    const stage = this.currentStage();

    if (!session || !stage || this.isCompleted()) return false;
    if (stage.solved) return this.advance(session);

    const hasAnswer = typeof answer === 'string' ? answer.trim().length > 0 : answer.length > 0;
    if (!hasAnswer) return false;

    const solved = checkAnswer(stage.challenge, answer);
    const acceptedText = solved && typeof answer === 'string' ? answer : undefined;
    const stages = [...session.stages];

    stages[session.currentStageIndex] = {
      ...stage,
      solved,
      attempts: stage.attempts + 1,
      acceptedText,
    };

    const updatedSession = { ...session, stages };
    if (solved) return this.advance(updatedSession);

    this.updateSession(updatedSession);
    return false;
  }

  nextStage(): boolean {
    const session = this.session();

    if (!session || !canAdvanceSession(session)) return false;

    return this.advance(session);
  }

  private updateSession(session: Session): void {
    this.sessionState.set(session);
    this.storage.save(session);
  }

  private advance(session: Session): boolean {
    const nextStageIndex = session.currentStageIndex + 1;

    if (nextStageIndex < session.stages.length) {
      this.updateSession({ ...session, currentStageIndex: nextStageIndex });
      return true;
    }

    const allStagesSolved = session.stages.every((stage) => stage.solved);
    if (!allStagesSolved) return false;

    this.updateSession({ ...session, completedAt: Date.now() });
    return true;
  }
}
