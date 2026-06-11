import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AuthResponse, ApiResponse } from '../models/api.models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initially have null currentUser', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
  });

  it('should load user from localStorage on initialization if present', () => {
    const mockUser: AuthResponse = {
      name: 'Test User',
      email: 'test@example.com',
      role: 'User',
      token: 'fake-token'
    };
    localStorage.setItem('fifa_user', JSON.stringify(mockUser));

    // Create a new instance of the service to trigger storage loading
    const newService = TestBed.runInInjectionContext(() => new AuthService());
    expect(newService.currentUser()).toEqual(mockUser);
    expect(newService.isAuthenticated()).toBe(true);
    expect(newService.isAdmin()).toBe(false);
  });

  it('should register successfully and set user session', () => {
    const mockUser: AuthResponse = {
      name: 'New User',
      email: 'new@example.com',
      role: 'User',
      token: 'register-token'
    };
    const mockResponse: ApiResponse<AuthResponse> = {
      success: true,
      message: 'Registered successfully',
      data: mockUser
    };

    service.register({ name: 'New User', email: 'new@example.com', password: 'Password123!' })
      .subscribe(res => {
        expect(res.success).toBe(true);
        expect(res.data).toEqual(mockUser);
      });

    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(service.currentUser()).toEqual(mockUser);
    expect(localStorage.getItem('fifa_user')).toContain('register-token');
  });

  it('should login successfully and set user session', () => {
    const mockUser: AuthResponse = {
      name: 'Admin User',
      email: 'admin@fifapoll.com',
      role: 'Admin',
      token: 'admin-token'
    };
    const mockResponse: ApiResponse<AuthResponse> = {
      success: true,
      message: 'Logged in successfully',
      data: mockUser
    };

    service.login({ email: 'admin@fifapoll.com', password: 'Admin@1234' })
      .subscribe(res => {
        expect(res.success).toBe(true);
        expect(res.data).toEqual(mockUser);
      });

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isAdmin()).toBe(true);
    expect(localStorage.getItem('fifa_user')).toContain('admin-token');
  });

  it('should logout and clear localStorage', () => {
    const mockUser: AuthResponse = {
      name: 'User',
      email: 'u@example.com',
      role: 'User',
      token: 'token'
    };
    service.currentUser.set(mockUser);
    localStorage.setItem('fifa_user', JSON.stringify(mockUser));

    const navigateSpy = vi.spyOn(router, 'navigate');

    service.logout();

    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('fifa_user')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/landing']);
  });

  it('should return token from getToken', () => {
    expect(service.getToken()).toBeNull();

    const mockUser: AuthResponse = {
      name: 'User',
      email: 'u@example.com',
      role: 'User',
      token: 'my-token'
    };
    service.currentUser.set(mockUser);

    expect(service.getToken()).toBe('my-token');
  });
});
