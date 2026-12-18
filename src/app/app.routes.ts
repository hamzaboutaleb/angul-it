import { Routes } from '@angular/router';
import { activeSessionGuard } from './guards/active-session';
import { Home } from './pages/home/home.js';
import { Captcha } from './pages/captcha/captcha.js';
import { Result } from './pages/result/result.js';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'captcha',
    canActivate: [activeSessionGuard],
    component: Captcha,
  },
  {
    path: 'result',
    component: Result,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
