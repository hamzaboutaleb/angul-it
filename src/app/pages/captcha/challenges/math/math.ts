import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { MathChallenge } from '../../../../models/challenge';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-math-challenge',
  templateUrl: './math.html',
  styleUrl: '../challenge.css',
})
export class MathChallengeComponent {
  readonly challenge = input.required<MathChallenge>();
  readonly answer = input.required<FormControl<string>>();
}
