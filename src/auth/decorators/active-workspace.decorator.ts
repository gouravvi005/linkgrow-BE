import {
  createParamDecorator,
  ExecutionContext,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

export interface WorkspaceRequestContext {
  headers?: Record<string, string | string[] | undefined>;
  user?: {
    id?: string;
    role?: string;
  };
  memberships?: Array<{
    workspaceId: string;
  }>;
}

export function resolveActiveWorkspaceId(
  request: WorkspaceRequestContext,
): string {
  const rawHeader = request.headers?.['x-workspace-id'];
  const workspaceId = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

  if (!workspaceId || !workspaceId.trim()) {
    throw new BadRequestException(
      'x-workspace-id header is required for this action',
    );
  }

  const normalizedId = workspaceId.trim();
  const userRole = String(request.user?.role || '').toUpperCase();

  if (userRole === 'SUPER_ADMIN' || userRole === 'SUPERADMIN') {
    return normalizedId;
  }

  const memberships = Array.isArray(request.memberships)
    ? request.memberships
    : [];
  const isMember = memberships.some((m) => m.workspaceId === normalizedId);

  if (!isMember) {
    throw new ForbiddenException('You are not a member of this workspace');
  }

  return normalizedId;
}

export const ActiveWorkspaceId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<WorkspaceRequestContext>();
    return resolveActiveWorkspaceId(request);
  },
);
