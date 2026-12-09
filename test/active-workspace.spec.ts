import { describe, it, expect } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  resolveActiveWorkspaceId,
  type WorkspaceRequestContext,
} from '../src/auth/decorators/active-workspace.decorator';

describe('ActiveWorkspaceId (resolveActiveWorkspaceId)', () => {
  it('throws BadRequestException when x-workspace-id header is missing', () => {
    const req: WorkspaceRequestContext = {
      headers: {},
      user: { id: 'u1', role: 'USER' },
      memberships: [{ workspaceId: 'ws-1' }],
    };

    expect(() => resolveActiveWorkspaceId(req)).toThrow(BadRequestException);
  });

  it('throws ForbiddenException when user requests another tenant workspace (IDOR)', () => {
    const req: WorkspaceRequestContext = {
      headers: { 'x-workspace-id': 'ws-other-tenant' },
      user: { id: 'u1', role: 'USER' },
      memberships: [{ workspaceId: 'ws-1' }],
    };

    expect(() => resolveActiveWorkspaceId(req)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when memberships are empty for non-SUPER_ADMIN', () => {
    const req: WorkspaceRequestContext = {
      headers: { 'x-workspace-id': 'ws-1' },
      user: { id: 'u1', role: 'ADMIN' },
      memberships: [],
    };

    expect(() => resolveActiveWorkspaceId(req)).toThrow(ForbiddenException);
  });

  it('returns workspaceId when user is a member of the workspace', () => {
    const req: WorkspaceRequestContext = {
      headers: { 'x-workspace-id': 'ws-1' },
      user: { id: 'u1', role: 'USER' },
      memberships: [{ workspaceId: 'ws-1' }, { workspaceId: 'ws-2' }],
    };

    expect(resolveActiveWorkspaceId(req)).toBe('ws-1');
  });

  it('allows SUPER_ADMIN to access any workspace', () => {
    const req: WorkspaceRequestContext = {
      headers: { 'x-workspace-id': 'ws-any' },
      user: { id: 'sa-1', role: 'SUPER_ADMIN' },
      memberships: [],
    };

    expect(resolveActiveWorkspaceId(req)).toBe('ws-any');
  });
});
