import { SESSION_KEY } from './session-storage';
import { TestBed } from '@angular/core/testing';
import { ChallengeService } from './challenge';

describe('ChallengeService', () => {
  beforeEach(() => localStorage.removeItem(SESSION_KEY));

  it('starts with the first challenge and no attempts on any stage', () => {
    const service = TestBed.inject(ChallengeService);
    const math = { type: 'math', left: 8, operator: '+', right: 5 } as const;
    const text = { type: 'text', code: 'K7MX' } as const;

    service.startSession([math, text]);

    expect(service.session()?.stages).toEqual([
      { challenge: math, attempts: 0, solved: false },
      { challenge: text, attempts: 0, solved: false },
    ]);
    expect(service.currentStage()?.challenge).toEqual(math);
    expect(service.canGoPrevious()).toBe(false);
    expect(service.progress()).toBe(0);
    expect(service.isCompleted()).toBe(false);
  });

  it('rejects an empty list without replacing the current session', () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession([{ type: 'text', code: 'K7MX' }]);
    const original = service.session();

    expect(() => service.startSession([])).toThrowError(/at least one challenge/);
    expect(service.session()).toBe(original);
  });

  it('starts without a session or an active stage', () => {
    const service = TestBed.inject(ChallengeService);

    expect(service.session()).toBeNull();
    expect(service.currentStage()).toBeNull();
    expect(service.canGoPrevious()).toBe(false);
  });

  it('reports zero progress and no completion before a session starts', () => {
    const service = TestBed.inject(ChallengeService);

    expect(service.progress()).toBe(0);
    expect(service.isCompleted()).toBe(false);
  });

  it('blocks skips, blank answers and changes after completion', () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession([{ type: 'math', left: 2, operator: '×', right: 3 }]);
    expect(service.nextStage()).toBe(false);
    service.previousStage();
    expect(service.submitAnswer('   ')).toBe(false);
    expect(service.currentStage()?.attempts).toBe(0);
    expect(service.submitAnswer('6abc')).toBe(false);
    expect(service.submitAnswer('6')).toBe(true);
    const finished = service.session();
    expect(service.submitAnswer('6')).toBe(false);
    expect(service.session()).toBe(finished);
  });
});
