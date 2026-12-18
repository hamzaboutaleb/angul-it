import { Component, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import type { ImageChallenge } from '../../../../models/challenge';

@Component({
  imports: [FormField],
  selector: 'app-image-challenge',
  templateUrl: './image.html',
  styleUrls: ['../challenge.css', './image.css'],
})
export class ImageChallengeComponent {
  readonly challenge = input.required<ImageChallenge>();
  readonly answer = input.required<FieldTree<boolean[]>>();

  protected get selectedCount(): number {
    return this.answer()()
      .value()
      .filter((selected) => selected).length;
  }
}
