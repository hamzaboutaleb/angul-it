import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ChallengeService } from '../../services/challenge';
import { Mascot } from '../../shared/mascot/mascot';

@Component({
  imports: [Mascot],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private readonly challenges = inject(ChallengeService);
  private readonly router = inject(Router);

  protected startChallenge(): void {
    this.challenges.startSession();
    void this.router.navigate(['/captcha']);
  }
}
