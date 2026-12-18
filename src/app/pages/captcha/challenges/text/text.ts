import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { TextChallenge } from '../../../../models/challenge';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-text-challenge',
  templateUrl: './text.html',
  styleUrls: ['../challenge.css', './text.css'],
})
export class TextChallengeComponent {
  readonly challenge = input.required<TextChallenge>();
  readonly answer = input.required<FormControl<string>>();
}
