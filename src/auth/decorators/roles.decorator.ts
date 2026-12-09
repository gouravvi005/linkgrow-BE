import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export type PlatformRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

export const Roles = (...roles: PlatformRole[]) =>
  SetMetadata(ROLES_KEY, roles);
