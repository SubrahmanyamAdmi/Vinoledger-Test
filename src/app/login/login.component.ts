import { Component, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private fb = inject(UntypedFormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loginForm: UntypedFormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  loading = false;
  error = '';
  resetMessage = '';
  resetError = '';
  showPassword = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async forgotPassword() {
    const emailControl = this.loginForm.get('email');
    const email = String(emailControl?.value || '').trim();
    this.resetMessage = '';
    this.resetError = '';

    if (!email || emailControl?.invalid) {
      emailControl?.markAsTouched();
      this.resetError = 'Enter a valid email address first.';
      return;
    }

    try {
      await this.auth.sendPasswordReset(email);
      this.resetMessage = 'If an account exists for this email, password reset instructions will be sent.';
    } catch (error) {
      this.resetError = this.getErrorMessage(error);
    }
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const { email, password } = this.loginForm.value;

    this.auth.login({ email, password }).subscribe({
      next: ({ user }) => {
        if (user.role === 'Admin') this.router.navigate(['/admin']);
        else if (user.role === 'Owner') this.router.navigate(['/owner']);
        else this.router.navigate(['/cashier-home']);
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.error = this.getErrorMessage(error);
      },
    });
  }

  private getErrorMessage(error: unknown): string {
    const code = error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

    if (code === 'auth/user-disabled') {
      return 'This account is inactive. Contact your administrator.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/invalid-email'
      || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
      return 'Invalid email or password.';
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'Unable to sign in. Please try again.';
  }
}