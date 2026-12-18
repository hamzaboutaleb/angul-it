import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { ChallengeService } from '../../services/challenge';
import { SESSION_KEY } from '../../services/session-storage';
import { Home } from './home';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    localStorage.removeItem(SESSION_KEY);

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('starts a fresh session and navigates to the CAPTCHA page', async () => {
    const service = TestBed.inject(ChallengeService);
    expect(service.session()).toBeNull();

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    const session = service.session();
    expect(session?.stages).toHaveLength(3);
    expect(session?.currentStageIndex).toBe(0);
    expect(TestBed.inject(Router).url).toBe('/captcha');
  });
});
