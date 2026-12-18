import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ChallengeService } from '../services/challenge';

export const activeSessionGuard: CanActivateFn = () => {
  const challenges = inject(ChallengeService);
  if (challenges.isCompleted()) return inject(Router).parseUrl('/result');
  return challenges.currentStage() ? true : inject(Router).parseUrl('/');
};
