import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-mascot',
  styleUrl: './mascot.css',
  templateUrl: './mascot.html',
})
export class Mascot {
  readonly mood = input<'idle' | 'happy' | 'concerned' | 'celebrate'>('idle');
}
