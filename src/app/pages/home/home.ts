import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Mascot } from '../../shared/mascot/mascot';

@Component({
  imports: [RouterLink, Mascot],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {}
