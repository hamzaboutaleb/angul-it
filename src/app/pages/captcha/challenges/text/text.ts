import { Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import type { TextChallenge } from '../../../../models/challenge';

@Component({
  imports: [FormField],
  selector: 'app-text-challenge',
  templateUrl: './text.html',
  styleUrls: ['../challenge.css', './text.css'],
})
export class TextChallengeComponent {
  readonly challenge = input.required<TextChallenge>();
  readonly answer = input.required<FieldTree<string>>();
}
