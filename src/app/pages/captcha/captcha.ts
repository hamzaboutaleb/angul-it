import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { disabled, form, maxLength, requiredError, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { isLastStage } from '../../models/session';
import { ChallengeService } from '../../services/challenge';
import { mathResult } from '../../services/check-answer';
import { Mascot } from '../../shared/mascot/mascot';
import { MathChallengeComponent } from './challenges/math/math';
import { TextChallengeComponent } from './challenges/text/text';
import { ImageChallengeComponent } from './challenges/image/image';

@Component({
  imports: [Mascot, MathChallengeComponent, TextChallengeComponent, ImageChallengeComponent],
  selector: 'app-captcha',
  styleUrls: ['./captcha.css', './captcha-motion.css'],
  templateUrl: './captcha.html',
})
export class Captcha {
  protected readonly challenges = inject(ChallengeService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly backwards = signal(false);
  protected readonly correct = signal(false);
  protected readonly error = signal('');
  protected readonly challenge = computed(() => this.challenges.currentStage()?.challenge);

  protected readonly reviewing = computed(() => this.challenges.currentStage()?.solved ?? false);

  protected readonly mascotMood = computed(() => {
    if (this.error()) return 'concerned';
    if (this.correct() || this.reviewing()) return 'happy';

    return 'idle';
  });

  protected readonly isLastStage = computed(() => isLastStage(this.challenges.session()));

  private readonly answer = linkedSignal(() => {
    const challenge = this.challenge();
    const reviewing = this.reviewing();
    const isImage = challenge?.type === 'image';
    const images = isImage ? challenge.images : [];
    let text = '';

    if (reviewing && challenge && !isImage) {
      // Older sessions may have no saved answer, so use the original prompt.
      const savedAnswer = this.challenges.currentStage()?.acceptedText;
      const expectedAnswer =
        challenge.type === 'math' ? String(mathResult(challenge)) : challenge.code;
      text = savedAnswer ?? expectedAnswer;
    }

    const tiles = images.map(
      (image) => reviewing && isImage && image.category === challenge.targetCategory,
    );

    return { text, tiles };
  });

  protected readonly form = form(this.answer, (path) => {
    disabled(path, { when: () => this.reviewing() });

    maxLength(path.text, () => {
      const challenge = this.challenge();
      return challenge?.type === 'text' ? challenge.code.length : undefined;
    });

    validate(path, ({ value }) => {
      const { text, tiles } = value();
      const isImage = this.challenge()?.type === 'image';
      const hasAnswer = isImage ? tiles.includes(true) : text.trim().length > 0;

      if (hasAnswer) return null;

      const message = isImage ? 'Select at least one image.' : 'Enter an answer.';
      return requiredError({ message });
    });
  });

  constructor() {
    afterNextRender(() => {
      const panel = this.panel()?.nativeElement;
      const viewport = panel?.parentElement;

      if (!panel || !viewport || typeof ResizeObserver === 'undefined') return;

      const observer = new ResizeObserver(([entry]) => {
        viewport.style.height = entry.contentRect.height + 'px';
      });
      observer.observe(panel);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected clearFeedback(): void {
    this.error.set('');
    this.correct.set(false);
  }

  protected previous(): void {
    this.backwards.set(true);
    this.clearFeedback();
    this.challenges.previousStage();
  }

  protected submit(event: Event): void {
    event.preventDefault();

    const challenge = this.challenge();

    if (!challenge) return;

    this.backwards.set(false);
    this.correct.set(false);

    if (this.reviewing()) {
      this.challenges.nextStage();
      return;
    }

    const [validationError] = this.form().errors();

    if (validationError?.message) {
      this.error.set(validationError.message);
      return;
    }

    const { text, tiles } = this.answer();
    const isImage = challenge.type === 'image';
    const answer = isImage
      ? challenge.images.filter((_, index) => tiles[index]).map((image) => image.id)
      : text;

    if (!this.challenges.submitAnswer(answer)) {
      this.error.set(
        isImage ? 'Select all matching images and no others.' : 'Incorrect answer. Try again.',
      );
      return;
    }

    this.error.set('');
    this.correct.set(true);

    if (this.challenges.isCompleted()) {
      void this.router.navigate(['/result'], { replaceUrl: true });
    }
  }
}
