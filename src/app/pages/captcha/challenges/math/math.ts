import { Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import type { MathChallenge } from '../../../../models/challenge';

@Component({
  imports: [FormField],
  selector: 'app-math-challenge',
  templateUrl: './math.html',
  styleUrl: '../challenge.css',
})
export class MathChallengeComponent {
  readonly challenge = input.required<MathChallenge>();
  readonly answer = input.required<FieldTree<string>>();
}
