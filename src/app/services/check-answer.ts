import type { Challenge, MathChallenge } from '../models/challenge';

export type Answer = string | readonly string[];

export function checkAnswer(challenge: Challenge, answer: Answer): boolean {
  if (challenge.type === 'image') {
    if (typeof answer === 'string') return false;

    const targets = challenge.images.filter((image) => image.category === challenge.targetCategory);
    const hasExpectedCount = targets.length > 0 && answer.length === targets.length;

    if (!hasExpectedCount) return false;

    return targets.every((image) => answer.includes(image.id));
  }

  if (typeof answer !== 'string') return false;

  const value = answer.trim();

  if (challenge.type === 'text') {
    return value.toUpperCase() === challenge.code;
  }

  const isWholeNumber = /^\d+$/.test(value);
  return isWholeNumber && Number(value) === mathResult(challenge);
}

export function mathResult({ left, operator, right }: MathChallenge): number {
  const results = { '+': left + right, '-': left - right, '×': left * right };
  return results[operator];
}
