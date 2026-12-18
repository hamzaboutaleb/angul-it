import { Component, input } from '@angular/core';
import type { TextChallenge } from '../../../../models/challenge';

@Component({
  selector: 'app-text-challenge',
  templateUrl: './text.html',
  styleUrls: ['../challenge.css', './text.css'],
})
export class TextChallengeComponent {
  readonly challenge = input.required<TextChallenge>();
}
