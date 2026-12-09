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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let DashboardService = class DashboardService {
    db;
    constructor(db) {
        this.db = db;
    }
    async getOverview(userId) {
        const memberships = await this.db.workspaceMember.findMany({
            where: { userId },
            select: { workspaceId: true },
        });
        const workspaceIds = memberships.map((m) => m.workspaceId);
        const profiles = workspaceIds.length
            ? await this.db.profile.findMany({
                where: { workspaceId: { in: workspaceIds }, deletedAt: null },
                select: { id: true, viewsCount: true, username: true, title: true },
            })
            : [];
        const profileIds = profiles.map((p) => p.id);
        const [totalLinks, totalClicks, subscription, notifications, recentClicks] = await Promise.all([
            profileIds.length
                ? this.db.link.count({
                    where: { profileId: { in: profileIds }, deletedAt: null },
                })
                : 0,
            profileIds.length
                ? this.db.clickEvent.count({
                    where: { profileId: { in: profileIds } },
                })
                : 0,
            workspaceIds.length
                ? this.db.subscription.findFirst({
                    where: { workspaceId: { in: workspaceIds }, deletedAt: null },
                    orderBy: { createdAt: 'desc' },
                    include: { plan: true },
                })
                : null,
            this.db.notification.findMany({
                where: { userId, deletedAt: null },
                orderBy: { createdAt: 'desc' },
                take: 5,
            }),
            profileIds.length
                ? this.db.clickEvent.findMany({
                    where: { profileId: { in: profileIds } },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                    include: { link: { select: { title: true, url: true } } },
                })
                : [],
        ]);
        const profileViews = profiles.reduce((acc, p) => acc + (p.viewsCount || 0), 0);
        return {
            totalLinks,
            totalClicks,
            profileViews,
            profile: profiles[0] ?? null,
            subscription,
            notifications,
            recentClicks,
        };
    }
    async getActivity(userId) {
        const [auditLogs, notifications] = await Promise.all([
            this.db.auditLog.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 20,
            }),
            this.db.notification.findMany({
                where: { userId, deletedAt: null },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
        ]);
        return {
            auditLogs,
            notifications,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map