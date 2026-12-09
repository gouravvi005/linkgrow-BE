import { DatabaseService } from "../database/database.service";
import { LinksRepository } from './links.repository';
import { CategoriesRepository } from './categories.repository';
import { SocialLinksRepository } from './social-links.repository';
export declare class LinksService {
    private readonly db;
    readonly linksRepository: LinksRepository;
    readonly categoriesRepository: CategoriesRepository;
    readonly socialLinksRepository: SocialLinksRepository;
    constructor(db: DatabaseService, linksRepository: LinksRepository, categoriesRepository: CategoriesRepository, socialLinksRepository: SocialLinksRepository);
    private resolveUserProfileId;
    findAllForUser(userId: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        title: string;
        sortOrder: number;
        profileId: string;
        thumbnailUrl: string | null;
        isPinned: boolean;
        isArchived: boolean;
        settings: import("@prisma/client/runtime/client").JsonValue | null;
        categoryId: string | null;
    }[]>;
    findOneForUser(userId: string, linkId: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        title: string;
        sortOrder: number;
        profileId: string;
        thumbnailUrl: string | null;
        isPinned: boolean;
        isArchived: boolean;
        settings: import("@prisma/client/runtime/client").JsonValue | null;
        categoryId: string | null;
    }>;
    createForUser(userId: string, data: any): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        title: string;
        sortOrder: number;
        profileId: string;
        thumbnailUrl: string | null;
        isPinned: boolean;
        isArchived: boolean;
        settings: import("@prisma/client/runtime/client").JsonValue | null;
        categoryId: string | null;
    }>;
    updateForUser(userId: string, linkId: string, data: any): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        title: string;
        sortOrder: number;
        profileId: string;
        thumbnailUrl: string | null;
        isPinned: boolean;
        isArchived: boolean;
        settings: import("@prisma/client/runtime/client").JsonValue | null;
        categoryId: string | null;
    }>;
    deleteForUser(userId: string, linkId: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        title: string;
        sortOrder: number;
        profileId: string;
        thumbnailUrl: string | null;
        isPinned: boolean;
        isArchived: boolean;
        settings: import("@prisma/client/runtime/client").JsonValue | null;
        categoryId: string | null;
    }>;
    getCategories(userId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }[]>;
    createCategory(userId: string, data: {
        name: string;
        sortOrder?: number;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    updateCategory(userId: string, id: string, data: {
        name?: string;
        sortOrder?: number;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    deleteCategory(userId: string, id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    getSocialLinks(userId: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }[]>;
    createSocialLink(userId: string, data: {
        platform: string;
        url: string;
        sortOrder?: number;
    }): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
    updateSocialLink(userId: string, id: string, data: {
        platform?: string;
        url?: string;
        sortOrder?: number;
    }): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
    deleteSocialLink(userId: string, id: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
}
