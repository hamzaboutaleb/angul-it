import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ChallengeService } from '../services/challenge';

export const completedSessionGuard: CanActivateFn = () => {
  const challenges = inject(ChallengeService);
  const router = inject(Router);

  if (challenges.isCompleted()) return true;

  const redirectPath = challenges.currentStage() ? '/captcha' : '/';
  return router.parseUrl(redirectPath);
};
