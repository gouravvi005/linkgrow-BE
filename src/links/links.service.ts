import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DatabaseService } from '@/database/database.service';
import { LinksRepository } from './links.repository';
import { CategoriesRepository } from './categories.repository';
import { SocialLinksRepository } from './social-links.repository';

@Injectable()
export class LinksService {
  constructor(
    private readonly db: DatabaseService,
    public readonly linksRepository: LinksRepository,
    public readonly categoriesRepository: CategoriesRepository,
    public readonly socialLinksRepository: SocialLinksRepository,
  ) {}

  private async resolveUserProfileId(userId: string): Promise<string> {
    const membership = await this.db.workspaceMember.findFirst({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) {
      throw new ForbiddenException('No workspace found for this user');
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

  async findAllForUser(userId: string) {
    const profileId = await this.resolveUserProfileId(userId);
    return this.db.link.findMany({
      where: { profileId, deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOneForUser(userId: string, linkId: string) {
    const profileId = await this.resolveUserProfileId(userId);
    const link = await this.db.link.findFirst({
      where: { id: linkId, profileId, deletedAt: null },
    });
    if (!link) {
      throw new NotFoundException('Link not found');
    }
    return link;
  }

  async createForUser(userId: string, data: any) {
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

  async updateForUser(userId: string, linkId: string, data: any) {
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

  async deleteForUser(userId: string, linkId: string) {
    await this.findOneForUser(userId, linkId);
    return this.db.link.update({
      where: { id: linkId },
      data: { deletedAt: new Date() },
    });
  }

  async getCategories(userId: string) {
    const profileId = await this.resolveUserProfileId(userId);
    return this.db.category.findMany({
      where: { profileId, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createCategory(
    userId: string,
    data: { name: string; sortOrder?: number },
  ) {
    const profileId = await this.resolveUserProfileId(userId);
    return this.db.category.create({
      data: {
        profileId,
        name: data.name,
        sortOrder: data.sortOrder ?? 0,
      },
    });
  }

  async updateCategory(
    userId: string,
    id: string,
    data: { name?: string; sortOrder?: number },
  ) {
    const profileId = await this.resolveUserProfileId(userId);
    const cat = await this.db.category.findFirst({
      where: { id, profileId, deletedAt: null },
    });
    if (!cat) throw new NotFoundException('Category not found');
    return this.db.category.update({ where: { id }, data });
  }

  async deleteCategory(userId: string, id: string) {
    const profileId = await this.resolveUserProfileId(userId);
    const cat = await this.db.category.findFirst({
      where: { id, profileId, deletedAt: null },
    });
    if (!cat) throw new NotFoundException('Category not found');
    return this.db.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getSocialLinks(userId: string) {
    const profileId = await this.resolveUserProfileId(userId);
    return this.db.socialLink.findMany({
      where: { profileId, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createSocialLink(
    userId: string,
    data: { platform: string; url: string; sortOrder?: number },
  ) {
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

  async updateSocialLink(
    userId: string,
    id: string,
    data: { platform?: string; url?: string; sortOrder?: number },
  ) {
    const profileId = await this.resolveUserProfileId(userId);
    const social = await this.db.socialLink.findFirst({
      where: { id, profileId, deletedAt: null },
    });
    if (!social) throw new NotFoundException('Social link not found');
    return this.db.socialLink.update({ where: { id }, data });
  }

  async deleteSocialLink(userId: string, id: string) {
    const profileId = await this.resolveUserProfileId(userId);
    const social = await this.db.socialLink.findFirst({
      where: { id, profileId, deletedAt: null },
    });
    if (!social) throw new NotFoundException('Social link not found');
    return this.db.socialLink.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
