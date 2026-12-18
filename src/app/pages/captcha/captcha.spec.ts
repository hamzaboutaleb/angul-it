import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { ChallengeService } from '../../services/challenge';
import { Home } from '../home/home';
import { Captcha } from './captcha';

describe('Captcha', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('redirects to Home without a session', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Home);
  });

  it('displays the active challenge and one progress segment per stage', async () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession([
      { type: 'math', left: 7, operator: '×', right: 4 },
      { type: 'text', code: 'AB234' },
    ]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Captcha);
    const page = harness.routeNativeElement!;
    expect(page.textContent).toContain('Challenge 1 of 2');
    expect(page.textContent).toContain('7 × 4 = ?');
    const steps = page.querySelectorAll('.captcha__step');
    expect(steps.length).toBe(2);
    expect(steps[0].classList.contains('captcha__step--current')).toBe(true);

    service.startSession([{ type: 'text', code: 'AB234' }]);
    harness.detectChanges();
    expect(page.textContent).toContain('Challenge 1 of 1');
    expect(page.textContent).toContain('Enter the code');
    expect(page.querySelector('#equation')).toBeNull();
  });
});
