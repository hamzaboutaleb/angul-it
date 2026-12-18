import { Component, inject } from '@angular/core';
import { ChallengeService } from '../../services/challenge';
import { Mascot } from '../../shared/mascot/mascot';

@Component({
  imports: [Mascot],
  selector: 'app-captcha',
  styleUrl: './captcha.css',
  templateUrl: './captcha.html',
})
export class Captcha {
  protected readonly challenges = inject(ChallengeService);
}
