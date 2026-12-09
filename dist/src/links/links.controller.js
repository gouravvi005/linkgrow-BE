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
exports.LinksController = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const auth_guard_1 = require("../auth/guards/auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const zod_validation_pipe_1 = require("../common/pipes/zod-validation.pipe");
const links_service_1 = require("./links.service");
const createLinkSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Title is required').max(160),
    url: zod_1.z.string().url('Valid URL is required'),
    categoryId: zod_1.z.string().uuid().optional().nullable(),
    thumbnailUrl: zod_1.z.string().url().optional().nullable(),
    isPinned: zod_1.z.boolean().optional(),
    sortOrder: zod_1.z.number().int().optional(),
    settings: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional().nullable(),
});
const updateLinkSchema = createLinkSchema.partial().extend({
    isArchived: zod_1.z.boolean().optional(),
});
const categorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(80),
    sortOrder: zod_1.z.number().int().optional(),
});
const socialLinkSchema = zod_1.z.object({
    platform: zod_1.z.string().min(1).max(40),
    url: zod_1.z.string().url('Valid URL is required'),
    sortOrder: zod_1.z.number().int().optional(),
});
let LinksController = class LinksController {
    linksService;
    constructor(linksService) {
        this.linksService = linksService;
    }
    async getCategories(user) {
        return this.linksService.getCategories(user.id);
    }
    async createCategory(user, body) {
        return this.linksService.createCategory(user.id, body);
    }
    async updateCategory(user, id, body) {
        return this.linksService.updateCategory(user.id, id, body);
    }
    async deleteCategory(user, id) {
        return this.linksService.deleteCategory(user.id, id);
    }
    async getSocialLinks(user) {
        return this.linksService.getSocialLinks(user.id);
    }
    async createSocialLink(user, body) {
        return this.linksService.createSocialLink(user.id, body);
    }
    async updateSocialLink(user, id, body) {
        return this.linksService.updateSocialLink(user.id, id, body);
    }
    async deleteSocialLink(user, id) {
        return this.linksService.deleteSocialLink(user.id, id);
    }
    async findAll(user) {
        return this.linksService.findAllForUser(user.id);
    }
    async create(user, body) {
        return this.linksService.createForUser(user.id, body);
    }
    async findOne(user, id) {
        return this.linksService.findOneForUser(user.id, id);
    }
    async update(user, id, body) {
        return this.linksService.updateForUser(user.id, id, body);
    }
    async remove(user, id) {
        return this.linksService.deleteForUser(user.id, id);
    }
};
exports.LinksController = LinksController;
__decorate([
    (0, common_1.Get)('categories'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Post)('categories'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(categorySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(categorySchema.partial()))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)('social'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "getSocialLinks", null);
__decorate([
    (0, common_1.Post)('social'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(socialLinkSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "createSocialLink", null);
__decorate([
    (0, common_1.Patch)('social/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(socialLinkSchema.partial()))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "updateSocialLink", null);
__decorate([
    (0, common_1.Delete)('social/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "deleteSocialLink", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(createLinkSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(updateLinkSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LinksController.prototype, "remove", null);
exports.LinksController = LinksController = __decorate([
    (0, common_1.Controller)('links'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [links_service_1.LinksService])
], LinksController);
//# sourceMappingURL=links.controller.js.map