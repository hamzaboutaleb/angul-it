import { Component, inject } from '@angular/core';
import { ChallengeService } from '../../services/challenge';
import { Mascot } from '../../shared/mascot/mascot';
import { MathChallengeComponent } from './challenges/math/math';
import { TextChallengeComponent } from './challenges/text/text';
import { ImageChallengeComponent } from './challenges/image/image';

@Component({
  imports: [Mascot, MathChallengeComponent, TextChallengeComponent, ImageChallengeComponent],
  selector: 'app-captcha',
  styleUrl: './captcha.css',
  templateUrl: './captcha.html',
})
export class Captcha {
  protected readonly challenges = inject(ChallengeService);
}
