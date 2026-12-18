import { Injectable } from '@angular/core';
import type { Challenge, ImageOption } from '../models/challenge';
import type { ChallengeStage, Session } from '../models/session';
import { checkAnswer } from './check-answer';

export const SESSION_KEY = 'angul-it.session.v1';

function isNonNegativeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function isValidTile(tile: ImageOption): boolean {
  const hasId = typeof tile?.id === 'string' && tile.id.length > 0;

  if (!hasId) return false;

  const hasLabels = typeof tile.alt === 'string' && typeof tile.category === 'string';
  const hasShapePath = typeof tile.src === 'string' && /^shapes\/[a-z-]+\.svg$/.test(tile.src);

  return hasLabels && hasShapePath;
}

function isValidChallenge(challenge: Challenge): boolean {
  switch (challenge?.type) {
    case 'math': {
      const { left, right, operator } = challenge;

      const validOperands = isNonNegativeInteger(left) && isNonNegativeInteger(right);
      const validOperator = ['+', '-', '×'].includes(operator);
      const validSubtraction = operator !== '-' || left >= right;

      return validOperands && validOperator && validSubtraction;
    }

    case 'text':
      return typeof challenge.code === 'string' && /^[A-Z0-9]{5}$/.test(challenge.code);

    case 'image': {
      const { images, targetCategory } = challenge;

      if (!Array.isArray(images) || !images.every(isValidTile)) return false;

      const uniqueIds = new Set(images.map((tile) => tile.id));
      const hasTarget = images.some((tile) => tile.category === targetCategory);

      return uniqueIds.size === images.length && hasTarget;
    }

    default:
      return false;
  }
}

function isValidStage(stage: ChallengeStage): boolean {
  if (!stage || !isValidChallenge(stage.challenge)) return false;

  const { attempts, solved, acceptedText } = stage;

  if (!isNonNegativeInteger(attempts) || typeof solved !== 'boolean') return false;
  if (solved && attempts === 0) return false;

  if (acceptedText === undefined) return true;

  return solved && typeof acceptedText === 'string' && checkAnswer(stage.challenge, acceptedText);
}

function isValidSession(session: Session): boolean {
  const { stages, currentStageIndex, startedAt, completedAt } = session;

  if (!Array.isArray(stages) || !stages.every(isValidStage)) return false;

  const lastStage = stages.length - 1;
  const validIndex = isNonNegativeInteger(currentStageIndex) && currentStageIndex <= lastStage;

  if (!validIndex || !isNonNegativeInteger(startedAt)) return false;

  const firstUnsolved = stages.findIndex((stage) => !stage.solved);

  if (firstUnsolved !== -1) {
    const hasSolvedStageAfterGap = stages.slice(firstUnsolved).some((stage) => stage.solved);

    return completedAt === null && currentStageIndex <= firstUnsolved && !hasSolvedStageAfterGap;
  }

  const validCompletionTime =
    completedAt !== null && Number.isSafeInteger(completedAt) && completedAt >= startedAt;

  return validCompletionTime && currentStageIndex === lastStage;
}

@Injectable({ providedIn: 'root' })
export class SessionStorage {
  load(): Session | null {
    try {
      const saved = localStorage.getItem(SESSION_KEY);

      if (saved === null) return null;

      const session = JSON.parse(saved);
      if (session && isValidSession(session)) return session;
    } catch {
      // The browser may block storage, or the saved JSON may be malformed.
    }

    this.clear();
    return null;
  }

  save(session: Session): void {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Avoid restoring stale progress after a failed write.
      this.clear();
    }
  }

  private clear(): void {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // The in-memory session still works when storage is disabled.
    }
  }
}
