import { TestBed } from '@angular/core/testing';
import { ChallengeGenerator } from './challenge-generator';

describe('ChallengeGenerator', () => {
  it('generates one of each challenge type', () => {
    const challenges = TestBed.inject(ChallengeGenerator).generate();
    expect(challenges.map((challenge) => challenge.type).sort()).toEqual(['image', 'math', 'text']);
  });

  it('keeps arithmetic nonnegative and produces a five-character code', () => {
    const challenges = TestBed.inject(ChallengeGenerator).generate();
    const math = challenges.find((challenge) => challenge.type === 'math')!;
    const text = challenges.find((challenge) => challenge.type === 'text')!;

    expect(math.left).toBeGreaterThan(0);
    expect(math.right).toBeGreaterThan(0);
    expect(math.right).toBeLessThanOrEqual(math.operator === '-' ? math.left : 9);
    expect(text.code).toMatch(/^[A-HJ-NP-Z2-9]{5}$/);
  });

  it('provides nine distinct tiles with three matching the target', () => {
    const challenges = TestBed.inject(ChallengeGenerator).generate();
    const image = challenges.find((challenge) => challenge.type === 'image')!;
    const matches = image.images.filter((tile) => tile.category === image.targetCategory);

    expect(image.images).toHaveLength(9);
    expect(new Set(image.images.map((tile) => tile.id)).size).toBe(9);
    expect(matches).toHaveLength(3);
  });
});
