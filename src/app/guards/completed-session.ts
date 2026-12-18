import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ChallengeService } from '../services/challenge';

export const completedSessionGuard: CanActivateFn = () => {
  const challenges = inject(ChallengeService);
  if (challenges.isCompleted()) return true;

  return inject(Router).parseUrl(challenges.currentStage() ? '/captcha' : '/');
};
