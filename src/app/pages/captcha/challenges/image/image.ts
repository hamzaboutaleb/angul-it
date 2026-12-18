import { Component, input } from '@angular/core';
import type { ImageChallenge } from '../../../../models/challenge';

@Component({
  selector: 'app-image-challenge',
  templateUrl: './image.html',
  styleUrls: ['../challenge.css', './image.css'],
})
export class ImageChallengeComponent {
  readonly challenge = input.required<ImageChallenge>();
}
