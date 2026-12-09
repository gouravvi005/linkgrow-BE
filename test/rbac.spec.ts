import { describe, it, expect, vi } from 'vitest';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '../src/auth/guards/auth.guard';
import { RolesGuard } from '../src/auth/guards/roles.guard';

describe('AuthGuard & RolesGuard', () => {
  it('blocks unauthenticated requests with UnauthorizedException', async () => {
    const authService: any = { getSession: vi.fn().mockResolvedValue(null) };
    const db: any = {
      session: { findUnique: vi.fn().mockResolvedValue(null) },
    };
    const guard = new AuthGuard(authService, db);

    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {} }),
      }),
    };

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('blocks expired bearer session with UnauthorizedException', async () => {
    const authService: any = { getSession: vi.fn().mockResolvedValue(null) };
    const db: any = {
      session: {
        findUnique: vi.fn().mockResolvedValue({
          id: 's1',
          token: 'expired_tok',
          expiresAt: new Date(Date.now() - 60_000),
          user: { id: 'u1', deletedAt: null },
        }),
      },
    };
    const guard = new AuthGuard(authService, db);

    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: { authorization: 'Bearer expired_tok' },
        }),
      }),
    };

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('blocks suspended user with ForbiddenException', async () => {
    const authService: any = {
      getSession: vi.fn().mockResolvedValue({
        user: { id: 'u1' },
        session: { id: 's1' },
      }),
    };
    const db: any = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'u1',
          status: 'suspended',
          role: 'USER',
          deletedAt: null,
        }),
      },
      workspaceMember: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const guard = new AuthGuard(authService, db);

    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {} }),
      }),
    };

    await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException);
  });

  it('RolesGuard blocks USER from ADMIN route and allows ADMIN / SUPER_ADMIN', () => {
    const reflector: any = {
      getAllAndOverride: vi.fn().mockReturnValue(['ADMIN', 'SUPER_ADMIN']),
    };
    const guard = new RolesGuard(reflector as Reflector);

    const makeCtx = (role: string) =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user: { id: 'u1', role } }),
        }),
      }) as any;

    expect(() => guard.canActivate(makeCtx('USER'))).toThrow(
      ForbiddenException,
    );
    expect(guard.canActivate(makeCtx('ADMIN'))).toBe(true);
    expect(guard.canActivate(makeCtx('SUPER_ADMIN'))).toBe(true);
  });

  it('RolesGuard restricts SUPER_ADMIN-only routes from ADMIN', () => {
    const reflector: any = {
      getAllAndOverride: vi.fn().mockReturnValue(['SUPER_ADMIN']),
    };
    const guard = new RolesGuard(reflector as Reflector);

    const makeCtx = (role: string) =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user: { id: 'u1', role } }),
        }),
      }) as any;

    expect(() => guard.canActivate(makeCtx('ADMIN'))).toThrow(
      ForbiddenException,
    );
    expect(guard.canActivate(makeCtx('SUPER_ADMIN'))).toBe(true);
  });
});
