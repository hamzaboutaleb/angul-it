import { Component, input } from '@angular/core';
import type { MathChallenge } from '../../../../models/challenge';

@Component({
  selector: 'app-math-challenge',
  templateUrl: './math.html',
  styleUrl: '../challenge.css',
})
export class MathChallengeComponent {
  readonly challenge = input.required<MathChallenge>();
}
