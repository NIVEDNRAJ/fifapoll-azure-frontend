import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';
import { AuthService } from '../services/auth.service';

describe('errorInterceptor', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let mockAuthService: any;

  beforeEach(() => {
    mockAuthService = {
      logout: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting()
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should pass through successful responses', () => {
    httpClient.get('/api/ok').subscribe(res => {
      expect(res).toEqual({ data: 'ok' });
    });

    const req = httpMock.expectOne('/api/ok');
    req.flush({ data: 'ok' });
  });

  it('should call authService.logout() on 401 Unauthorized', () => {
    httpClient.get('/api/unauth').subscribe({
      next: () => { throw new Error('should have failed'); },
      error: (err) => {
        expect(err.message).toBe('Unauthorized');
      }
    });

    const req = httpMock.expectOne('/api/unauth');
    req.flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(mockAuthService.logout).toHaveBeenCalled();
  });

  it('should call authService.logout() on 403 Forbidden', () => {
    httpClient.get('/api/forbidden').subscribe({
      next: () => { throw new Error('should have failed'); },
      error: (err) => {
        expect(err.message).toBe('Access denied');
      }
    });

    const req = httpMock.expectOne('/api/forbidden');
    req.flush(
      { message: 'Access denied' },
      { status: 403, statusText: 'Forbidden' }
    );

    expect(mockAuthService.logout).toHaveBeenCalled();
  });

  it('should format message from validation array error', () => {
    httpClient.get('/api/validation-err').subscribe({
      next: () => { throw new Error('should have failed'); },
      error: (err) => {
        expect(err.message).toBe('Email is invalid');
      }
    });

    const req = httpMock.expectOne('/api/validation-err');
    req.flush(
      { errors: ['Email is invalid', 'Password is weak'] },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should fall back to statusText if no error message body is present', () => {
    httpClient.get('/api/server-err').subscribe({
      next: () => { throw new Error('should have failed'); },
      error: (err) => {
        expect(err.message).toBe('Internal Server Error');
      }
    });

    const req = httpMock.expectOne('/api/server-err');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });
  });
});
