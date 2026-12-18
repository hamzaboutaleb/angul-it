import { Injectable } from '@angular/core';
import type { Challenge } from '../models/challenge';
import { checkAnswer } from './check-answer';
import type { Session } from '../models/session';

export const SESSION_KEY = 'angul-it.session.v1';

function validChallenge(challenge: Challenge): boolean {
  switch (challenge?.type) {
    case 'math':
      return (
        Number.isSafeInteger(challenge.left) &&
        Number.isSafeInteger(challenge.right) &&
        ['+', '-', '×'].includes(challenge.operator) &&
        challenge.left >= 0 &&
        challenge.right >= 0 &&
        (challenge.operator !== '-' || challenge.left >= challenge.right)
      );
    case 'text':
      return typeof challenge.code === 'string' && /^[A-Z0-9]{5}$/.test(challenge.code);
    case 'image': {
      const { images, targetCategory } = challenge;
      return (
        Array.isArray(images) &&
        images.length > 0 &&
        images.every(
          (tile) =>
            typeof tile?.id === 'string' &&
            tile.id.length > 0 &&
            typeof tile.alt === 'string' &&
            typeof tile.category === 'string' &&
            typeof tile.src === 'string' &&
            /^shapes\/[a-z-]+\.svg$/.test(tile.src),
        ) &&
        new Set(images.map((tile) => tile.id)).size === images.length &&
        images.some((tile) => tile.category === targetCategory)
      );
    }
    default:
      return false;
  }
}

function validSession(session: Session): boolean {
  const { stages, currentStageIndex, startedAt, completedAt } = session;
  if (
    !Array.isArray(stages) ||
    !Number.isInteger(currentStageIndex) ||
    currentStageIndex < 0 ||
    currentStageIndex >= stages.length
  )
    return false;
  if (!Number.isSafeInteger(startedAt) || startedAt < 0) return false;

  let reachedUnsolved = false;
  for (const stage of stages) {
    if (!stage || !validChallenge(stage.challenge)) return false;
    if (!Number.isSafeInteger(stage.attempts) || stage.attempts < 0) return false;
    if (typeof stage.solved !== 'boolean') return false;
    if (stage.solved && (stage.attempts === 0 || reachedUnsolved)) return false;
    if (stage.acceptedText !== undefined) {
      if (!stage.solved || typeof stage.acceptedText !== 'string') return false;
      if (!checkAnswer(stage.challenge, stage.acceptedText)) return false;
    }
    if (!stage.solved) reachedUnsolved = true;
  }

  const firstUnsolved = stages.findIndex((stage) => !stage.solved);
  if (firstUnsolved !== -1) return completedAt === null && currentStageIndex <= firstUnsolved;
  return (
    completedAt !== null &&
    Number.isSafeInteger(completedAt) &&
    completedAt >= startedAt &&
    currentStageIndex === stages.length - 1
  );
}

@Injectable({ providedIn: 'root' })
export class SessionStorage {
  load(): Session | null {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved === null) return null;
      const session = JSON.parse(saved);
      if (session && validSession(session)) return session;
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
