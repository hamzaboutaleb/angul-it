import { Component } from '@angular/core';
import { Mascot } from '../../shared/mascot/mascot';

@Component({
  imports: [Mascot],
  selector: 'app-captcha',
  styleUrl: './captcha.css',
  templateUrl: './captcha.html',
})
export class Captcha {}
