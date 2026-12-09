import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth.service';
import { DatabaseService } from '@/database/database.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly db: DatabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    let user: any = null;
    let session: any = null;

    // 1. Try Better Auth cookie/header session
    try {
      const sessionResponse = await this.auth.getSession(request);
      if (sessionResponse?.user) {
        user = sessionResponse.user;
        session = sessionResponse.session;
      }
    } catch {
      // Fallback to Bearer token check below
    }

    // 2. Support Authorization: Bearer <sessionToken>
    if (!user) {
      const authHeader = request.headers['authorization'];
      const bearerToken =
        typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
          ? authHeader.slice(7).trim()
          : null;

      if (bearerToken) {
        try {
          const dbSession = await this.db.session.findUnique({
            where: { token: bearerToken },
            include: { user: true },
          });

          if (
            dbSession &&
            dbSession.expiresAt > new Date() &&
            !dbSession.user.deletedAt
          ) {
            session = {
              id: dbSession.id,
              token: dbSession.token,
              userId: dbSession.userId,
              expiresAt: dbSession.expiresAt,
            };
            user = dbSession.user;
          }
        } catch {
          // Handled below as unauthorized
        }
      }
    }

    if (!user) {
      throw new UnauthorizedException(
        'Authentication session invalid or expired',
      );
    }

    // Ensure fresh status & role from DB when available
    try {
      const dbUser = await this.db.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          emailVerified: true,
          phone: true,
          avatar: true,
          image: true,
          status: true,
          role: true,
          subscription: true,
          deletedAt: true,
        },
      });

      if (!dbUser || dbUser.deletedAt) {
        throw new UnauthorizedException('User account no longer exists');
      }

      if (dbUser.status === 'suspended') {
        throw new ForbiddenException('Account is suspended');
      }

      user = dbUser;
    } catch (err) {
      if (
        err instanceof UnauthorizedException ||
        err instanceof ForbiddenException
      ) {
        throw err;
      }
    }

    request.user = user;
    request.session = session;

    // Resolve workspace memberships + roles + permissions for RBAC
    try {
      const memberships = await this.db.workspaceMember.findMany({
        where: { userId: user.id },
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });
      request.memberships = memberships;
    } catch {
      request.memberships = [];
    }

    return true;
  }
}
