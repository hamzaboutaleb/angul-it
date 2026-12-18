import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { mathResult } from '../../services/check-answer';
import { ChallengeService } from '../../services/challenge';
import { Mascot } from '../../shared/mascot/mascot';
import { MathChallengeComponent } from './challenges/math/math';
import { TextChallengeComponent } from './challenges/text/text';
import { ImageChallengeComponent } from './challenges/image/image';

@Component({
  imports: [
    ReactiveFormsModule,
    Mascot,
    MathChallengeComponent,
    TextChallengeComponent,
    ImageChallengeComponent,
  ],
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

  protected readonly form = computed(() => {
    const challenge = this.challenge();
    const images = challenge?.type === 'image' ? challenge.images : [];
    const form = new FormGroup({
      text: new FormControl('', {
        nonNullable: true,
        validators:
          challenge?.type === 'image' ? [] : [Validators.required, Validators.pattern(/\S/)],
      }),
      tiles: new FormArray(
        images.map(() => new FormControl(false, { nonNullable: true })),
        images.length
          ? (control) => (control.value.includes(true) ? null : { required: true })
          : null,
      ),
    });

    if (challenge && this.reviewing()) {
      if (challenge.type === 'image') {
        form.controls.tiles.setValue(
          images.map((image) => image.category === challenge.targetCategory),
        );
      } else {
        // Sessions saved before review mode only contain the original prompt.
        const saved = this.challenges.currentStage()?.acceptedText;
        form.controls.text.setValue(
          saved ?? (challenge.type === 'math' ? String(mathResult(challenge)) : challenge.code),
        );
      }
      form.disable();
    }
    return form;
  });

  constructor() {
    afterNextRender(() => {
      const panel = this.panel()?.nativeElement;
      if (!panel || typeof ResizeObserver === 'undefined') return;
      const viewport = panel.parentElement!;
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

  protected submit(): void {
    const challenge = this.challenge();
    if (!challenge) return;

    this.backwards.set(false);
    this.correct.set(false);
    if (this.reviewing()) {
      this.challenges.nextStage();
      return;
    }

    const form = this.form();
    if (form.invalid) {
      this.error.set(
        challenge.type === 'image' ? 'Select at least one image.' : 'Enter an answer.',
      );
      return;
    }

    const { text, tiles } = form.getRawValue();
    const answer =
      challenge.type === 'image'
        ? challenge.images.filter((_, index) => tiles[index]).map((image) => image.id)
        : text;

    if (!this.challenges.submitAnswer(answer)) {
      this.error.set(
        challenge.type === 'image'
          ? 'Select all matching images and no others.'
          : 'Incorrect answer. Try again.',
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
