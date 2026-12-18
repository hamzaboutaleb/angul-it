import { Injectable } from '@angular/core';
import type { Challenge, ImageChallenge, MathChallenge, TextChallenge } from '../models/challenge';

const shapes = ['circle', 'square', 'triangle'];
const colors = ['mint', 'gold', 'pink'];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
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
  generate(): Challenge[] {
    return shuffle([this.math(), this.text(), this.image()]);
  }

  private math(): MathChallenge {
    const operators = ['+', '-', '×'] as const;
    const operator = operators[randomIndex(operators.length)];
    const left = randomIndex(9) + 1;
    const right = randomIndex(operator === '-' ? left : 9) + 1;
    return { type: 'math', left, operator, right };
  }

  private text(): TextChallenge {
    const code = Array.from({ length: 5 }, () => alphabet[randomIndex(alphabet.length)]).join('');
    return { type: 'text', code };
  }

  private image(): ImageChallenge {
    const images = shapes.flatMap((shape) =>
      colors.map((color) => ({
        id: `${color}-${shape}`,
        src: `shapes/${color}-${shape}.svg`,
        alt: `${color} ${shape}`,
        category: shape,
      })),
    );

    return {
      type: 'image',
      targetCategory: shapes[randomIndex(shapes.length)],
      images: shuffle(images),
    };
  }
}
