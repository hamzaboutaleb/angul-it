import { Component, input } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';
import type { ImageChallenge } from '../../../../models/challenge';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-image-challenge',
  templateUrl: './image.html',
  styleUrls: ['../challenge.css', './image.css'],
})
export class ImageChallengeComponent {
  readonly challenge = input.required<ImageChallenge>();
  readonly answer = input.required<FormArray<FormControl<boolean>>>();

  protected get selectedCount(): number {
    return this.answer().controls.filter((control) => control.value).length;
  }
}
