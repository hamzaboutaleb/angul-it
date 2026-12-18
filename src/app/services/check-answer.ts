import type { Challenge } from '../models/challenge';

export type Answer = string | readonly string[];

export function checkAnswer(challenge: Challenge, answer: Answer): boolean {
  if (challenge.type === 'image') {
    if (typeof answer === 'string') return false;
    const targets = challenge.images.filter((image) => image.category === challenge.targetCategory);
    return (
      targets.length > 0 &&
      targets.length === answer.length &&
      targets.every((image) => answer.includes(image.id))
    );
  }

  if (typeof answer !== 'string') return false;
  const value = answer.trim();
  if (challenge.type === 'text') {
    return value.toUpperCase() === challenge.code;
  }

  const { left, operator, right } = challenge;
  const results = { '+': left + right, '-': left - right, '×': left * right };
  return /^\d+$/.test(value) && Number(value) === results[operator];
}
