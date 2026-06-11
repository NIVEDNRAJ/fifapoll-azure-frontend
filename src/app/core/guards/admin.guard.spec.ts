import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { adminGuard } from './admin.guard';
import { AuthService } from '../services/auth.service';

describe('adminGuard', () => {
  let mockAuthService: any;
  let router: Router;

  beforeEach(() => {
    mockAuthService = {
      isAuthenticated: () => false,
      isAdmin: () => false
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('should allow activation when user is authenticated and is admin', () => {
    mockAuthService.isAuthenticated = () => true;
    mockAuthService.isAdmin = () => true;

    const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any));

    expect(result).toBe(true);
  });

  it('should redirect to /dashboard and block activation when user is authenticated but not admin', () => {
    mockAuthService.isAuthenticated = () => true;
    mockAuthService.isAdmin = () => false;
    const navigateSpy = vi.spyOn(router, 'navigate');

    const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any));

    expect(result).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should redirect to /dashboard and block activation when user is not authenticated', () => {
    mockAuthService.isAuthenticated = () => false;
    mockAuthService.isAdmin = () => false;
    const navigateSpy = vi.spyOn(router, 'navigate');

    const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any));

    expect(result).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });
});
