export declare const ROLES_KEY = "roles";
export type PlatformRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';
export declare const Roles: (...roles: PlatformRole[]) => import("@nestjs/common").CustomDecorator<string>;
