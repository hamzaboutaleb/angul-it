import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ChallengeService } from '../services/challenge';

export const activeSessionGuard: CanActivateFn = () => {
  const challenges = inject(ChallengeService);
  const router = inject(Router);

  if (challenges.isCompleted()) return router.parseUrl('/result');
  if (challenges.currentStage()) return true;

  return router.parseUrl('/');
};
