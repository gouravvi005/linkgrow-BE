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
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/guards/auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const database_service_1 = require("../database/database.service");
let NotificationsController = class NotificationsController {
    db;
    constructor(db) {
        this.db = db;
    }
    async list(user, page, limit) {
        const p = Math.max(1, Number(page) || 1);
        const take = Math.min(50, Math.max(1, Number(limit) || 20));
        const skip = (p - 1) * take;
        const [items, total, unreadCount] = await Promise.all([
            this.db.notification.findMany({
                where: { userId: user.id, deletedAt: null },
                orderBy: { createdAt: 'desc' },
                skip,
                take,
            }),
            this.db.notification.count({
                where: { userId: user.id, deletedAt: null },
            }),
            this.db.notification.count({
                where: { userId: user.id, deletedAt: null, readAt: null },
            }),
        ]);
        return {
            items,
            unreadCount,
            pagination: {
                page: p,
                limit: take,
                total,
                totalPages: Math.ceil(total / take) || 1,
            },
        };
    }
    async markAsRead(user, id) {
        const existing = await this.db.notification.findFirst({
            where: { id, userId: user.id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Notification not found');
        }
        return this.db.notification.update({
            where: { id },
            data: { readAt: new Date() },
        });
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "list", null);
__decorate([
    (0, common_1.Patch)(':id/read'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "markAsRead", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, common_1.Controller)('notifications'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map