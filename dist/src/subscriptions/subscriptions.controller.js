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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/guards/auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const database_service_1 = require("../database/database.service");
let SubscriptionsController = class SubscriptionsController {
    db;
    constructor(db) {
        this.db = db;
    }
    async listPlansAndSubscriptions(user) {
        const memberships = await this.db.workspaceMember.findMany({
            where: { userId: user.id },
            select: { workspaceId: true },
        });
        const workspaceIds = memberships.map((m) => m.workspaceId);
        const [plans, subscriptions] = await Promise.all([
            this.db.plan.findMany({
                where: { deletedAt: null },
                orderBy: { priceMonthly: 'asc' },
            }),
            workspaceIds.length
                ? this.db.subscription.findMany({
                    where: { workspaceId: { in: workspaceIds }, deletedAt: null },
                    include: { plan: true },
                    orderBy: { createdAt: 'desc' },
                })
                : [],
        ]);
        return { plans, subscriptions };
    }
    async getCurrent(user) {
        const memberships = await this.db.workspaceMember.findMany({
            where: { userId: user.id },
            select: { workspaceId: true },
        });
        const workspaceIds = memberships.map((m) => m.workspaceId);
        if (!workspaceIds.length) {
            return null;
        }
        return this.db.subscription.findFirst({
            where: { workspaceId: { in: workspaceIds }, deletedAt: null },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "listPlansAndSubscriptions", null);
__decorate([
    (0, common_1.Get)('current'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getCurrent", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, common_1.Controller)('subscriptions'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], SubscriptionsController);
//# sourceMappingURL=subscriptions.controller.js.map