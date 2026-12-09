"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("better-auth/crypto");
const database_service_1 = require("../database/database.service");
const users_repository_1 = require("./users.repository");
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
let UsersService = class UsersService {
    db;
    usersRepo;
    constructor(db, usersRepo) {
        this.db = db;
        this.usersRepo = usersRepo;
    }
    async getUserById(id) {
        const user = await this.db.user.findFirst({
            where: { id, deletedAt: null },
            select: SAFE_USER_SELECT,
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async updateMe(userId, data) {
        if (data.username) {
            const existing = await this.db.user.findFirst({
                where: { username: data.username, NOT: { id: userId } },
            });
            if (existing) {
                throw new common_1.ConflictException('Username is already taken');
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
    async changePassword(userId, currentPassword, newPassword) {
        const user = await this.db.user.findUnique({ where: { id: userId } });
        if (!user || user.deletedAt) {
            throw new common_1.NotFoundException('User not found');
        }
        const account = await this.db.account.findFirst({
            where: { userId, password: { not: null } },
        });
        const storedHash = account?.password || user.password;
        if (storedHash) {
            const isValid = await (0, crypto_1.verifyPassword)({
                hash: storedHash,
                password: currentPassword,
            });
            if (!isValid) {
                throw new common_1.UnauthorizedException('Current password is incorrect');
            }
        }
        else if (!currentPassword) {
            throw new common_1.BadRequestException('Current password is required');
        }
        const newHash = await (0, crypto_1.hashPassword)(newPassword);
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
    async deleteMe(userId) {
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
    async createWorkspace(userId, name, slug) {
        const existing = await this.db.workspace.findUnique({
            where: { slug },
        });
        if (existing) {
            throw new common_1.ConflictException('Workspace slug already in use');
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
    async getWorkspacesForUser(userId) {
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        users_repository_1.UsersRepository])
], UsersService);
//# sourceMappingURL=users.service.js.map