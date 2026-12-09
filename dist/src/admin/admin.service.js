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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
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
let AdminService = class AdminService {
    db;
    constructor(db) {
        this.db = db;
    }
    async getDashboardStats() {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const [totalUsers, newUsers, verifiedUsers, activeUsers, suspendedUsers, totalSubscriptions, activePremiumUsers, revenueAgg, recentRegistrations, recentActivities,] = await Promise.all([
            this.db.user.count({ where: { deletedAt: null } }),
            this.db.user.count({
                where: { deletedAt: null, createdAt: { gte: thirtyDaysAgo } },
            }),
            this.db.user.count({ where: { deletedAt: null, emailVerified: true } }),
            this.db.user.count({ where: { deletedAt: null, status: 'active' } }),
            this.db.user.count({ where: { deletedAt: null, status: 'suspended' } }),
            this.db.subscription.count({ where: { deletedAt: null } }),
            this.db.subscription.count({
                where: { deletedAt: null, status: 'ACTIVE' },
            }),
            this.db.payment.aggregate({
                where: { status: 'SUCCESS', deletedAt: null },
                _sum: { amount: true },
            }),
            this.db.user.findMany({
                where: { deletedAt: null },
                orderBy: { createdAt: 'desc' },
                take: 10,
                select: SAFE_USER_SELECT,
            }),
            this.db.auditLog.findMany({
                orderBy: { createdAt: 'desc' },
                take: 15,
                include: {
                    user: {
                        select: { id: true, name: true, email: true, role: true },
                    },
                },
            }),
        ]);
        return {
            totalUsers,
            newUsers,
            verifiedUsers,
            activeUsers,
            suspendedUsers,
            totalSubscriptions,
            activePremiumUsers,
            totalRevenue: revenueAgg._sum.amount ?? 0,
            recentRegistrations,
            recentActivities,
        };
    }
    async listUsers(params) {
        const page = Math.max(1, Number(params.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
        const skip = (page - 1) * limit;
        const where = { deletedAt: null };
        if (params.search) {
            where.OR = [
                { name: { contains: params.search, mode: 'insensitive' } },
                { email: { contains: params.search, mode: 'insensitive' } },
                { username: { contains: params.search, mode: 'insensitive' } },
            ];
        }
        if (params.role && params.role !== 'ALL') {
            where.role = params.role;
        }
        if (params.status && params.status !== 'ALL') {
            where.status = params.status;
        }
        const [items, total] = await Promise.all([
            this.db.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: SAFE_USER_SELECT,
            }),
            this.db.user.count({ where }),
        ]);
        return {
            items,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit) || 1,
            },
        };
    }
    async getUserDetails(id) {
        const user = await this.db.user.findFirst({
            where: { id, deletedAt: null },
            select: {
                ...SAFE_USER_SELECT,
                memberships: {
                    include: {
                        role: true,
                        workspace: {
                            include: {
                                subscriptions: { include: { plan: true } },
                                payments: { orderBy: { createdAt: 'desc' }, take: 10 },
                            },
                        },
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async updateUser(id, actorId, data) {
        await this.getUserDetails(id);
        const updated = await this.db.user.update({
            where: { id },
            data,
            select: SAFE_USER_SELECT,
        });
        await this.db.auditLog.create({
            data: {
                userId: actorId,
                action: 'ADMIN_UPDATE_USER',
                entityType: 'User',
                entityId: id,
                details: data,
            },
        });
        return updated;
    }
    async updateUserStatus(id, actorId, status) {
        if (id === actorId && status === 'suspended') {
            throw new common_1.BadRequestException('Cannot suspend your own account');
        }
        await this.getUserDetails(id);
        const updated = await this.db.user.update({
            where: { id },
            data: { status },
            select: SAFE_USER_SELECT,
        });
        if (status === 'suspended') {
            await this.db.session.deleteMany({ where: { userId: id } });
        }
        await this.db.auditLog.create({
            data: {
                userId: actorId,
                action: `ADMIN_SET_STATUS_${status.toUpperCase()}`,
                entityType: 'User',
                entityId: id,
                details: { status },
            },
        });
        return updated;
    }
    async updateUserRole(id, actorId, role) {
        await this.getUserDetails(id);
        const updated = await this.db.user.update({
            where: { id },
            data: { role },
            select: SAFE_USER_SELECT,
        });
        await this.db.auditLog.create({
            data: {
                userId: actorId,
                action: `ADMIN_SET_ROLE_${role}`,
                entityType: 'User',
                entityId: id,
                details: { role },
            },
        });
        return updated;
    }
    async listSubscriptions(page = 1, limit = 20) {
        const skip = (Math.max(1, page) - 1) * Math.min(100, Math.max(1, limit));
        const take = Math.min(100, Math.max(1, limit));
        const [items, total] = await Promise.all([
            this.db.subscription.findMany({
                where: { deletedAt: null },
                skip,
                take,
                orderBy: { createdAt: 'desc' },
                include: {
                    plan: true,
                    workspace: { select: { id: true, name: true, slug: true } },
                },
            }),
            this.db.subscription.count({ where: { deletedAt: null } }),
        ]);
        return {
            items,
            pagination: {
                page,
                limit: take,
                total,
                totalPages: Math.ceil(total / take) || 1,
            },
        };
    }
    async listPayments(page = 1, limit = 20) {
        const skip = (Math.max(1, page) - 1) * Math.min(100, Math.max(1, limit));
        const take = Math.min(100, Math.max(1, limit));
        const [items, total] = await Promise.all([
            this.db.payment.findMany({
                where: { deletedAt: null },
                skip,
                take,
                orderBy: { createdAt: 'desc' },
                include: {
                    workspace: { select: { id: true, name: true, slug: true } },
                },
            }),
            this.db.payment.count({ where: { deletedAt: null } }),
        ]);
        return {
            items,
            pagination: {
                page,
                limit: take,
                total,
                totalPages: Math.ceil(total / take) || 1,
            },
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], AdminService);
//# sourceMappingURL=admin.service.js.map