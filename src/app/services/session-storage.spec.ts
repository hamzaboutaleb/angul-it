import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ChallengeService } from './challenge';
import { SESSION_KEY } from './session-storage';

describe('Session persistence', () => {
  beforeEach(() => localStorage.removeItem(SESSION_KEY));

  function reload() {
    TestBed.resetTestingModule();
    return TestBed.inject(ChallengeService);
  }

  it('restores the generated order, prompts and image tiles', () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession();
    const saved = service.session();
    expect(reload().session()).toEqual(saved);
  });

  it('resumes after a mistake, backward navigation, completion and restart', () => {
    let service = TestBed.inject(ChallengeService);
    service.startSession([
      { type: 'math', left: 4, operator: '+', right: 2 },
      { type: 'text', code: 'ABC23' },
    ]);
    service.submitAnswer('6');
    service.submitAnswer('wrong');
    service = reload();
    expect(service.session()?.currentStageIndex).toBe(1);
    expect(service.currentStage()?.attempts).toBe(1);
    service.previousStage();
    service = reload();
    expect(service.currentStage()?.solved).toBe(true);
    service.nextStage();
    service.submitAnswer('ABC23');
    const completed = service.session();
    service = reload();
    expect(service.isCompleted()).toBe(true);
    expect(service.session()).toEqual(completed);
    service.startSession();
    expect(reload().progress()).toBe(0);
  });

  it('discards malformed or inconsistent progress', () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession();
    const session = service.session();
    for (const saved of [
      '{',
      JSON.stringify({ ...session, currentStageIndex: 2 }),
      JSON.stringify({ ...session, completedAt: Date.now() }),
      JSON.stringify({ ...session, stages: [{}] }),
    ]) {
      localStorage.setItem(SESSION_KEY, saved);
      expect(reload().session()).toBeNull();
      expect(localStorage.getItem(SESSION_KEY)).toBeNull();
    }
  });

  it('still works in memory if browser storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined);
    try {
      const service = TestBed.inject(ChallengeService);
      service.startSession([{ type: 'text', code: 'ABC23' }]);
      expect(service.submitAnswer('ABC23')).toBe(true);
      expect(service.isCompleted()).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
