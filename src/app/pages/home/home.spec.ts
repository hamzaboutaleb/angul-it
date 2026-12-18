import { SESSION_KEY } from '../../services/session-storage';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { ChallengeService } from '../../services/challenge';
import { Home } from './home';

describe('Home', () => {
  beforeEach(() => localStorage.removeItem(SESSION_KEY));

  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
