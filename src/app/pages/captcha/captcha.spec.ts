import { SESSION_KEY } from '../../services/session-storage';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { ChallengeService } from '../../services/challenge';
import { Home } from '../home/home';
import { Captcha } from './captcha';

describe('Captcha', () => {
  beforeEach(() => localStorage.removeItem(SESSION_KEY));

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

  it('preserves repeated characters in the code and limits input length', async () => {
    TestBed.inject(ChallengeService).startSession([{ type: 'text', code: 'S7S77' }]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Captcha);
    const page = harness.routeNativeElement!;
    expect(page.querySelector('#code')?.textContent?.trim()).toBe('S7S77');
    expect(page.querySelector('input')?.maxLength).toBe(5);
  });

  it('lets users select and deselect multiple image tiles independently', async () => {
    TestBed.inject(ChallengeService).startSession([
      {
        type: 'image',
        targetCategory: 'circle',
        images: ['mint', 'gold'].map((color) => ({
          id: color,
          src: `shapes/${color}-circle.svg`,
          alt: `${color} circle`,
          category: 'circle',
        })),
      },
    ]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Captcha);
    const page = harness.routeNativeElement!;
    expect(page.textContent).toContain('Select every circle');
    const tiles = page.querySelectorAll('input');
    expect(tiles.length).toBe(2);
    expect(tiles[0].getAttribute('aria-label')).toBe('mint circle');
    expect(page.textContent).toContain('0 of 2 selected');
    tiles[0].click();
    tiles[1].click();
    expect(tiles[0].checked).toBe(true);
    tiles[0].click();
    expect(tiles[0].checked).toBe(false);
    expect(tiles[1].checked).toBe(true);
    harness.detectChanges();
    expect(page.textContent).toContain('1 of 2 selected');
  });

  it('checks all three forms, preserves solved stages and opens results', async () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession([
      { type: 'math', left: 4, operator: '-', right: 4 },
      { type: 'text', code: 'BA729' },
      {
        type: 'image',
        targetCategory: 'square',
        images: ['circle', 'square'].map((category) => ({
          category,
          id: category,
          alt: category,
          src: `shapes/gold-${category}.svg`,
        })),
      },
    ]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Captcha);
    const page = harness.routeNativeElement!;
    const submit = () => {
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      harness.detectChanges();
    };
    const enter = (value: string) => {
      const input = page.querySelector('input')!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      submit();
    };

    submit();
    expect(page.textContent).toContain('Enter an answer');
    expect(service.currentStage()?.attempts).toBe(0);
    enter('1');
    expect(page.textContent).toContain('Incorrect');
    expect(page.querySelector('.mascot')?.getAttribute('data-mood')).toBe('concerned');
    expect(service.currentStage()?.attempts).toBe(1);
    enter('0');
    expect(page.textContent).toContain('Challenge 2 of 3');
    expect(service.progress()).toBe(33);
    expect(page.querySelector('.mascot')?.getAttribute('data-mood')).toBe('happy');
    expect(page.querySelector('.captcha__check')).toBeTruthy();

    page.querySelector<HTMLButtonElement>('button[type=button]')!.click();
    harness.detectChanges();
    expect(page.textContent).toContain('Challenge solved');
    expect(page.querySelector('.captcha__viewport--back')).toBeTruthy();
    expect(page.querySelector('.captcha__check')).toBeNull();
    expect(page.textContent).toContain('4 - 4 = ?');
    expect(page.querySelector('input')?.disabled).toBe(true);
    expect(page.querySelector('input')?.value).toBe('0');
    submit();
    expect(service.session()?.stages[0].attempts).toBe(2);
    enter('ba729');
    page.querySelector<HTMLButtonElement>('button[type=button]')!.click();
    harness.detectChanges();
    expect(page.querySelector('input')?.value).toBe('ba729');
    expect(page.querySelector('input')?.disabled).toBe(true);
    submit();
    expect(page.textContent).toContain('Finish');
    submit();
    expect(page.textContent).toContain('Select at least one image');
    const tiles = page.querySelectorAll('input');
    tiles[0].click();
    tiles[1].click();
    submit();
    expect(service.isCompleted()).toBe(false);
    expect(tiles[0].checked).toBe(true);
    tiles[0].click();
    submit();
    await harness.fixture.whenStable();
    expect(service.isCompleted()).toBe(true);
    expect(service.progress()).toBe(100);
    expect(service.session()?.stages.map((stage) => stage.attempts)).toEqual([2, 1, 2]);
    expect(TestBed.inject(Router).url).toBe('/result');
  });

  it('restores a locked image selection after refresh and resumes on Next', async () => {
    const service = TestBed.inject(ChallengeService);
    service.startSession([
      {
        type: 'image',
        targetCategory: 'circle',
        images: ['square', 'circle'].map((category) => ({
          id: category,
          category,
          alt: category,
          src: `shapes/mint-${category}.svg`,
        })),
      },
      { type: 'text', code: 'B7WXY' },
    ]);
    service.submitAnswer(['circle']);
    service.previousStage();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/captcha', Captcha);
    const page = harness.routeNativeElement!;
    const tiles = Array.from(page.querySelectorAll('input'));
    expect(tiles.map((tile) => tile.checked)).toEqual([false, true]);
    expect(tiles.every((tile) => tile.disabled)).toBe(true);
    expect(page.textContent).toContain('1 of 2 selected');
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    harness.detectChanges();
    expect(page.textContent).toContain('Challenge 2 of 2');
    expect(page.querySelector('input')?.disabled).toBe(false);
    expect(TestBed.inject(ChallengeService).session()?.stages[0].attempts).toBe(1);
  });
});
