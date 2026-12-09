import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { DatabaseService } from '@/database/database.service';
import { UsersRepository } from './users.repository';

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  username: true,
  email: true,
  emailVerified: true,
  phone: true,
  provider: true,
  image: true,
  avatar: true,
  status: true,
  role: true,
  subscription: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class UsersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly usersRepo: UsersRepository,
  ) {}

  async getUserById(id: string) {
    const user = await this.db.user.findFirst({
      where: { id, deletedAt: null },
      select: SAFE_USER_SELECT,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateMe(
    userId: string,
    data: { name?: string; username?: string; phone?: string; avatar?: string },
  ) {
    if (data.username) {
      const existing = await this.db.user.findFirst({
        where: { username: data.username, NOT: { id: userId } },
      });
      if (existing) {
        throw new ConflictException('Username is already taken');
      }
    }

    return this.db.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.username !== undefined ? { username: data.username } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.avatar !== undefined
          ? { avatar: data.avatar, image: data.avatar }
          : {}),
      },
      select: SAFE_USER_SELECT,
    });
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt) {
      throw new NotFoundException('User not found');
    }

    const account = await this.db.account.findFirst({
      where: { userId, password: { not: null } },
    });

    const storedHash = account?.password || user.password;
    if (storedHash) {
      const isValid = await verifyPassword({
        hash: storedHash,
        password: currentPassword,
      });
      if (!isValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }
    } else if (!currentPassword) {
      throw new BadRequestException('Current password is required');
    }

    const newHash = await hashPassword(newPassword);

    await this.db.$transaction([
      this.db.user.update({
        where: { id: userId },
        data: { password: newHash },
      }),
      this.db.account.updateMany({
        where: { userId },
        data: { password: newHash },
      }),
    ]);

    return { message: 'Password updated successfully' };
  }

  async deleteMe(userId: string) {
    await this.db.$transaction([
      this.db.user.update({
        where: { id: userId },
        data: { deletedAt: new Date(), status: 'deleted' },
      }),
      this.db.session.deleteMany({
        where: { userId },
      }),
    ]);
    return { message: 'Account deleted successfully' };
  }

  async createWorkspace(userId: string, name: string, slug: string) {
    const existing = await this.db.workspace.findUnique({
      where: { slug },
    });
    if (existing) {
      throw new ConflictException('Workspace slug already in use');
    }

    return this.db.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: { name, slug },
      });

      let ownerRole = await tx.role.findUnique({
        where: { name: 'OWNER' },
      });

      if (!ownerRole) {
        ownerRole = await tx.role.create({
          data: {
            name: 'OWNER',
            description: 'Workspace Owner with full privileges',
          },
        });
      }

      await tx.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId,
          roleId: ownerRole.id,
        },
      });

      return workspace;
    });
  }

  async getWorkspacesForUser(userId: string) {
    return this.db.workspace.findMany({
      where: {
        members: {
          some: { userId },
        },
        deletedAt: null,
      },
      include: {
        members: {
          include: {
            role: true,
          },
        },
      },
    });
  }
}
