import { SESSION_KEY } from '../../services/session-storage';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { ChallengeService } from '../../services/challenge';
import { Captcha } from '../captcha/captcha';
import { Home } from '../home/home';
import { Result } from './result';

describe('Result', () => {
  beforeEach(() => localStorage.removeItem(SESSION_KEY));

  let service: ChallengeService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    service = TestBed.inject(ChallengeService);
  });

  it('redirects to Home without a session', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/result', Home);
  });

  it('keeps the current stage when an unfinished session requests results', async () => {
    service.startSession([
      { type: 'math', left: 1, operator: '+', right: 2 },
      { type: 'text', code: 'ABC23' },
    ]);
    service.submitAnswer('3');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/result', Captcha);
    expect(harness.routeNativeElement?.textContent).toContain('Challenge 2 of 2');
  });

  it('restores progress before checking the CAPTCHA and result routes', async () => {
    service.startSession([{ type: 'text', code: 'ABC23' }]);
    service.submitAnswer('wrong');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const active = await RouterTestingHarness.create();
    await active.navigateByUrl('/result', Captcha);
    const restored = TestBed.inject(ChallengeService);
    expect(restored.currentStage()?.attempts).toBe(1);
    restored.submitAnswer('ABC23');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const completed = await RouterTestingHarness.create();
    await completed.navigateByUrl('/result', Result);
    expect(completed.routeNativeElement?.textContent).toContain('2 attempts');
  });

  it('returns Home without replacing the completed session', async () => {
    service.startSession([{ type: 'text', code: 'ABC23' }]);
    service.submitAnswer('ABC23');
    const completed = service.session();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/result', Result);

    harness.routeNativeElement!.querySelector('a')!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/');
    expect(service.session()).toBe(completed);
  });

  it('shows elapsed time and attempts, then restarts with fresh stages', async () => {
    const clock = vi.spyOn(Date, 'now');
    try {
      clock.mockReturnValue(1000);
      service.startSession([
        { type: 'math', left: 1, operator: '+', right: 2 },
        { type: 'text', code: 'ABC23' },
      ]);
      service.submitAnswer('4');
      service.submitAnswer('3');
      clock.mockReturnValue(66000);
      service.submitAnswer('ABC23');
    } finally {
      clock.mockRestore();
    }

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/result', Result);
    const page = harness.routeNativeElement!;
    const stats = Array.from(page.querySelectorAll('dd'), (stat) => stat.textContent);
    expect(stats).toEqual(['2/2', '3', '1:05']);
    const rows = page.querySelectorAll('li');
    expect(rows[0].textContent).toContain('2 attempts');
    expect(rows[1].textContent).toContain('1 attempt');

    page.querySelector('button')!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/captcha');
    expect(service.session()?.currentStageIndex).toBe(0);
    expect(service.session()?.stages).toHaveLength(3);
    expect(service.currentStage()?.attempts).toBe(0);
    expect(service.progress()).toBe(0);
    expect(service.isCompleted()).toBe(false);
  });
});
