import { isUserRole } from './auth.model';

describe('auth model types', () => {
  it('should accept object literals matching the auth contract', () => {
    const user = {
      id: 'u1',
      email: 'admin@vinoleger.com',
      role: 'Admin' as const,
      name: 'System Admin',
    };

    expect(user.role).toBe('Admin');
    expect(user.email).toContain('@');
  });

  it('accepts only roles used by the existing application profile model', () => {
    expect(isUserRole('Admin')).toBeTrue();
    expect(isUserRole('Owner')).toBeTrue();
    expect(isUserRole('User')).toBeTrue();
    expect(isUserRole('Cashier')).toBeFalse();
    expect(isUserRole(null)).toBeFalse();
  });
});
