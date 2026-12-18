import { Injectable } from '@angular/core';
import type { Challenge, ImageChallenge, MathChallenge, TextChallenge } from '../models/challenge';

const shapes = ['circle', 'square', 'triangle'];
const colors = ['mint', 'gold', 'pink'];
const alphabet = [...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'];
const operators = ['+', '-', '×'] as const;

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function pickRandom<T>(items: readonly T[]): T {
  return items[randomIndex(items.length)];
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

@Injectable({ providedIn: 'root' })
export class ChallengeGenerator {
  generate(count = 3): Challenge[] {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new RangeError('Challenge count must be a non-negative integer.');
    }

    const challenges: Challenge[] = [];

    while (challenges.length < count) {
      const batch = shuffle([this.math(), this.text(), this.image()]);
      challenges.push(...batch);
    }

    return challenges.slice(0, count);
  }

  private math(): MathChallenge {
    const operator = pickRandom(operators);
    const left = randomIndex(9) + 1;
    const maxRight = operator === '-' ? left : 9;
    const right = randomIndex(maxRight) + 1;
    return { type: 'math', left, operator, right };
  }

  private text(): TextChallenge {
    const code = Array.from({ length: 5 }, () => pickRandom(alphabet)).join('');
    return { type: 'text', code };
  }

  private image(): ImageChallenge {
    const targetCategory = pickRandom(shapes);
    const images = shapes.flatMap((category) =>
      colors.map((color) => {
        const id = `${color}-${category}`;
        return {
          id,
          src: `shapes/${id}.svg`,
          alt: `${color} ${category}`,
          category,
        };
      }),
    );

    return { type: 'image', targetCategory, images: shuffle(images) };
  }
}
