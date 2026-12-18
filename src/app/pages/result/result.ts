import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ChallengeService } from '../../services/challenge';
import { Mascot } from '../../shared/mascot/mascot';

@Component({
  imports: [Mascot, RouterLink],
  selector: 'app-result',
  styleUrls: ['./result.css', './result-motion.css'],
  templateUrl: './result.html',
})
export class Result {
  private readonly challenges = inject(ChallengeService);
  private readonly router = inject(Router);

  protected readonly labels = {
    math: 'Math',
    text: 'Text verification',
    image: 'Image selection',
  };

  protected readonly summary = computed(() => {
    const session = this.challenges.session();
    if (!session || session.completedAt === null) return null;

    const seconds = Math.max(0, Math.floor((session.completedAt - session.startedAt) / 1000));
    const minutes = Math.floor(seconds / 60);
    return {
      stages: session.stages,
      attempts: session.stages.reduce((total, stage) => total + stage.attempts, 0),
      duration: minutes + ':' + String(seconds % 60).padStart(2, '0'),
    };
  });

  protected restart(): void {
    this.challenges.startSession();
    void this.router.navigate(['/captcha'], { replaceUrl: true });
  }
}
