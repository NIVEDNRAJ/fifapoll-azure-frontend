import { TestBed, ComponentFixture } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthService: any;
  let mockSnackBar: any;
  let router: Router;

  beforeEach(async () => {
    mockAuthService = {
      login: vi.fn(),
      currentUser: signal(null)
    };

    mockSnackBar = {
      open: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, NoopAnimationsModule],
      providers: [
        provideRouter([])
      ]
    })
    .overrideComponent(LoginComponent, {
      set: {
        providers: [
          { provide: AuthService, useValue: mockAuthService },
          { provide: MatSnackBar, useValue: mockSnackBar }
        ]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form when empty', () => {
    expect(component.loginForm.valid).toBe(false);
  });

  it('should validate email format', () => {
    const emailCtrl = component.loginForm.get('email');
    emailCtrl?.setValue('invalidemail');
    expect(emailCtrl?.hasError('email')).toBe(true);

    emailCtrl?.setValue('valid@example.com');
    expect(emailCtrl?.hasError('email')).toBe(false);
  });

  it('should call authService.login and navigate to /dashboard for User role', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    mockAuthService.login.mockReturnValue(of({
      success: true,
      message: 'Login successful',
      data: { id: 1, name: 'John', email: 'john@example.com', role: 'User', token: 'token' }
    }));

    component.loginForm.patchValue({
      email: 'john@example.com',
      password: 'Password123!'
    });

    component.onSubmit();

    expect(mockAuthService.login).toHaveBeenCalledWith({
      email: 'john@example.com',
      password: 'Password123!'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(mockSnackBar.open).toHaveBeenCalledWith('Login successful', 'Close', expect.any(Object));
  });

  it('should navigate to /admin-dashboard for Admin role', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    mockAuthService.login.mockReturnValue(of({
      success: true,
      message: 'Login successful',
      data: { id: 1, name: 'Admin', email: 'admin@fifapoll.com', role: 'Admin', token: 'token' }
    }));

    component.loginForm.patchValue({
      email: 'admin@fifapoll.com',
      password: 'Password123!'
    });

    component.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith(['/admin-dashboard']);
  });

  it('should display snackbar when login API returns success=false', () => {
    mockAuthService.login.mockReturnValue(of({
      success: false,
      message: 'Invalid credentials',
      data: null
    }));

    component.loginForm.patchValue({
      email: 'john@example.com',
      password: 'wrongpassword'
    });

    component.onSubmit();

    expect(mockSnackBar.open).toHaveBeenCalledWith('Invalid credentials', 'Close', { duration: 4000 });
  });

  it('should display error message on API failure', () => {
    mockAuthService.login.mockReturnValue(throwError(() => new Error('Connection refused')));

    component.loginForm.patchValue({
      email: 'john@example.com',
      password: 'Password123!'
    });

    component.onSubmit();

    expect(mockSnackBar.open).toHaveBeenCalledWith('Connection refused', 'Close', { duration: 4000 });
  });

  // Security input check: XSS and SQL Injection payloads
  it('should safely bind and validate malicious inputs without crashing', () => {
    const emailCtrl = component.loginForm.get('email');
    const passCtrl = component.loginForm.get('password');

    // Test XSS payload
    emailCtrl?.setValue('<script>alert("XSS")</script>');
    passCtrl?.setValue('Password123!');
    fixture.detectChanges();
    expect(emailCtrl?.hasError('email')).toBe(true); // Invalid email format caught by validator

    // Test SQL Injection payload
    emailCtrl?.setValue("admin@fifapoll.com' OR '1'='1");
    passCtrl?.setValue("'; DROP TABLE Users; --");
    fixture.detectChanges();
    // Component should hold these values without throwing or crashing
    expect(component.loginForm.value.email).toBe("admin@fifapoll.com' OR '1'='1");
    expect(component.loginForm.value.password).toBe("'; DROP TABLE Users; --");
  });
});
