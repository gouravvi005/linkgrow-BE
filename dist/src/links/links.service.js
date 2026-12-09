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
exports.LinksService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const links_repository_1 = require("./links.repository");
const categories_repository_1 = require("./categories.repository");
const social_links_repository_1 = require("./social-links.repository");
let LinksService = class LinksService {
    db;
    linksRepository;
    categoriesRepository;
    socialLinksRepository;
    constructor(db, linksRepository, categoriesRepository, socialLinksRepository) {
        this.db = db;
        this.linksRepository = linksRepository;
        this.categoriesRepository = categoriesRepository;
        this.socialLinksRepository = socialLinksRepository;
    }
    async resolveUserProfileId(userId) {
        const membership = await this.db.workspaceMember.findFirst({
            where: { userId },
            orderBy: { createdAt: 'asc' },
        });
        if (!membership) {
            throw new common_1.ForbiddenException('No workspace found for this user');
        }
        let profile = await this.db.profile.findFirst({
            where: { workspaceId: membership.workspaceId, deletedAt: null },
        });
        if (!profile) {
            const user = await this.db.user.findUnique({ where: { id: userId } });
            profile = await this.db.profile.create({
                data: {
                    workspaceId: membership.workspaceId,
                    username: user?.username || `user_${userId.slice(0, 8)}`,
                    title: user?.name || 'My Profile',
                    isPublished: true,
                },
            });
        }
        return profile.id;
    }
    async findAllForUser(userId) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.link.findMany({
            where: { profileId, deletedAt: null },
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        });
    }
    async findOneForUser(userId, linkId) {
        const profileId = await this.resolveUserProfileId(userId);
        const link = await this.db.link.findFirst({
            where: { id: linkId, profileId, deletedAt: null },
        });
        if (!link) {
            throw new common_1.NotFoundException('Link not found');
        }
        return link;
    }
    async createForUser(userId, data) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.link.create({
            data: {
                profileId,
                title: data.title,
                url: data.url,
                categoryId: data.categoryId || null,
                thumbnailUrl: data.thumbnailUrl || null,
                isPinned: data.isPinned ?? false,
                sortOrder: data.sortOrder ?? 0,
                settings: data.settings ?? undefined,
            },
        });
    }
    async updateForUser(userId, linkId, data) {
        await this.findOneForUser(userId, linkId);
        return this.db.link.update({
            where: { id: linkId },
            data: {
                ...(data.title !== undefined ? { title: data.title } : {}),
                ...(data.url !== undefined ? { url: data.url } : {}),
                ...(data.categoryId !== undefined
                    ? { categoryId: data.categoryId }
                    : {}),
                ...(data.thumbnailUrl !== undefined
                    ? { thumbnailUrl: data.thumbnailUrl }
                    : {}),
                ...(data.isPinned !== undefined ? { isPinned: data.isPinned } : {}),
                ...(data.isArchived !== undefined
                    ? { isArchived: data.isArchived }
                    : {}),
                ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
                ...(data.settings !== undefined ? { settings: data.settings } : {}),
            },
        });
    }
    async deleteForUser(userId, linkId) {
        await this.findOneForUser(userId, linkId);
        return this.db.link.update({
            where: { id: linkId },
            data: { deletedAt: new Date() },
        });
    }
    async getCategories(userId) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.category.findMany({
            where: { profileId, deletedAt: null },
            orderBy: { sortOrder: 'asc' },
        });
    }
    async createCategory(userId, data) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.category.create({
            data: {
                profileId,
                name: data.name,
                sortOrder: data.sortOrder ?? 0,
            },
        });
    }
    async updateCategory(userId, id, data) {
        const profileId = await this.resolveUserProfileId(userId);
        const cat = await this.db.category.findFirst({
            where: { id, profileId, deletedAt: null },
        });
        if (!cat)
            throw new common_1.NotFoundException('Category not found');
        return this.db.category.update({ where: { id }, data });
    }
    async deleteCategory(userId, id) {
        const profileId = await this.resolveUserProfileId(userId);
        const cat = await this.db.category.findFirst({
            where: { id, profileId, deletedAt: null },
        });
        if (!cat)
            throw new common_1.NotFoundException('Category not found');
        return this.db.category.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async getSocialLinks(userId) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.socialLink.findMany({
            where: { profileId, deletedAt: null },
            orderBy: { sortOrder: 'asc' },
        });
    }
    async createSocialLink(userId, data) {
        const profileId = await this.resolveUserProfileId(userId);
        return this.db.socialLink.create({
            data: {
                profileId,
                platform: data.platform,
                url: data.url,
                sortOrder: data.sortOrder ?? 0,
            },
        });
    }
    async updateSocialLink(userId, id, data) {
        const profileId = await this.resolveUserProfileId(userId);
        const social = await this.db.socialLink.findFirst({
            where: { id, profileId, deletedAt: null },
        });
        if (!social)
            throw new common_1.NotFoundException('Social link not found');
        return this.db.socialLink.update({ where: { id }, data });
    }
    async deleteSocialLink(userId, id) {
        const profileId = await this.resolveUserProfileId(userId);
        const social = await this.db.socialLink.findFirst({
            where: { id, profileId, deletedAt: null },
        });
        if (!social)
            throw new common_1.NotFoundException('Social link not found');
        return this.db.socialLink.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
};
exports.LinksService = LinksService;
exports.LinksService = LinksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        links_repository_1.LinksRepository,
        categories_repository_1.CategoriesRepository,
        social_links_repository_1.SocialLinksRepository])
], LinksService);
//# sourceMappingURL=links.service.js.map