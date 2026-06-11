import { TestBed, ComponentFixture } from '@angular/core/testing';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let mockAuthService: any;
  let mockSnackBar: any;
  let router: Router;

  beforeEach(async () => {
    mockAuthService = {
      register: vi.fn(),
      currentUser: signal(null)
    };

    mockSnackBar = {
      open: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, NoopAnimationsModule],
      providers: [
        provideRouter([])
      ]
    })
    .overrideComponent(RegisterComponent, {
      set: {
        providers: [
          { provide: AuthService, useValue: mockAuthService },
          { provide: MatSnackBar, useValue: mockSnackBar }
        ]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate form fields when empty', () => {
    expect(component.registerForm.valid).toBe(false);
  });

  it('should enforce name minlength of 3', () => {
    const nameCtrl = component.registerForm.get('name');
    nameCtrl?.setValue('Jo');
    expect(nameCtrl?.hasError('minlength')).toBe(true);

    nameCtrl?.setValue('Jon');
    expect(nameCtrl?.hasError('minlength')).toBe(false);
  });

  it('should validate password complexity regex', () => {
    const passCtrl = component.registerForm.get('password');
    // Weak password
    passCtrl?.setValue('simple');
    expect(passCtrl?.hasError('pattern')).toBe(true);

    // Strong password: uppercase, lowercase, number, special character, min 8 chars
    passCtrl?.setValue('Password123!');
    expect(passCtrl?.hasError('pattern')).toBe(false);
  });

  it('should validate password mismatch', () => {
    component.registerForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'Password456!'
    });
    expect(component.registerForm.hasError('passwordMismatch')).toBe(true);

    component.registerForm.patchValue({
      confirmPassword: 'Password123!'
    });
    expect(component.registerForm.hasError('passwordMismatch')).toBe(false);
  });

  it('should register and navigate to /dashboard on success', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    mockAuthService.register.mockReturnValue(of({
      success: true,
      message: 'Account created successfully',
      data: { id: 1, name: 'John Doe', email: 'john@example.com', role: 'User', token: 'token' }
    }));

    component.registerForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });

    component.onSubmit();

    expect(mockAuthService.register).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(mockSnackBar.open).toHaveBeenCalledWith('Account created successfully', 'Close', { duration: 3000 });
  });

  it('should display error message on registration failure', () => {
    mockAuthService.register.mockReturnValue(throwError(() => new Error('Email already registered')));

    component.registerForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });

    component.onSubmit();

    expect(mockSnackBar.open).toHaveBeenCalledWith('Email already registered', 'Close', { duration: 4000 });
  });

  // Security input check: XSS and SQL Injection payloads
  it('should safely bind and validate malicious inputs without crashing during registration', () => {
    const nameCtrl = component.registerForm.get('name');
    const emailCtrl = component.registerForm.get('email');
    const passCtrl = component.registerForm.get('password');

    nameCtrl?.setValue('<script>alert("XSS")</script>');
    emailCtrl?.setValue("sqli@example.com' OR '1'='1");
    passCtrl?.setValue("'; DROP TABLE Users; --");
    fixture.detectChanges();

    // Component holds these values without throwing or crashing
    expect(component.registerForm.value.name).toBe('<script>alert("XSS")</script>');
    expect(component.registerForm.value.email).toBe("sqli@example.com' OR '1'='1");
    expect(component.registerForm.value.password).toBe("'; DROP TABLE Users; --");
  });
});
