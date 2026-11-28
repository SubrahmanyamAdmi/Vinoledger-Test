import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authSpy: jasmine.SpyObj<AuthService>;
  let navigateSpy: jasmine.Spy;

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj('AuthService', ['login', 'sendPasswordReset']);
    authSpy.login.and.returnValue(of({
      token: 'token',
      user: { id: 'uid', email: 'user@example.com', role: 'Owner' },
    }));
    navigateSpy = jasmine.createSpy('navigate');

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: { navigate: navigateSpy } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not render a role selector', () => {
    expect(fixture.nativeElement.querySelector('.role-list')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('input').length).toBe(2);
  });

  it('routes from the authenticated profile role', () => {
    const destinations: Array<{ role: 'Admin' | 'Owner' | 'User'; path: string }> = [
      { role: 'Admin', path: '/admin' },
      { role: 'Owner', path: '/owner' },
      { role: 'User', path: '/cashier-home' },
    ];

    destinations.forEach(({ role, path }) => {
      authSpy.login.and.returnValue(of({
        token: 'token',
        user: { id: 'uid', email: 'user@example.com', role },
      }));
      component.loginForm.setValue({ email: 'user@example.com', password: 'password' });
      component.onSubmit();
      expect(navigateSpy).toHaveBeenCalledWith([path]);
      navigateSpy.calls.reset();
    });
  });

  it('sends password reset to the entered email address', async () => {
    authSpy.sendPasswordReset.and.resolveTo();
    component.loginForm.patchValue({ email: 'user@example.com' });

    await component.forgotPassword();

    expect(authSpy.sendPasswordReset).toHaveBeenCalledWith('user@example.com');
    expect(component.resetMessage).toContain('password reset instructions');
  });
});
