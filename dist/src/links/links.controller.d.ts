import { z } from 'zod';
import { LinksService } from './links.service';
declare const createLinkSchema: z.ZodObject<{
    title: z.ZodString;
    url: z.ZodString;
    categoryId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    thumbnailUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    isPinned: z.ZodOptional<z.ZodBoolean>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
    settings: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
}, z.core.$strip>;
declare const updateLinkSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    thumbnailUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    isPinned: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    sortOrder: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    settings: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>>;
    isArchived: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
declare const categorySchema: z.ZodObject<{
    name: z.ZodString;
    sortOrder: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
declare const socialLinkSchema: z.ZodObject<{
    platform: z.ZodString;
    url: z.ZodString;
    sortOrder: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare class LinksController {
    private readonly linksService;
    constructor(linksService: LinksService);
    getCategories(user: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }[]>;
    createCategory(user: any, body: z.infer<typeof categorySchema>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    updateCategory(user: any, id: string, body: Partial<z.infer<typeof categorySchema>>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    deleteCategory(user: any, id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
    }>;
    getSocialLinks(user: any): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }[]>;
    createSocialLink(user: any, body: z.infer<typeof socialLinkSchema>): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
    updateSocialLink(user: any, id: string, body: Partial<z.infer<typeof socialLinkSchema>>): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
    deleteSocialLink(user: any, id: string): Promise<{
        url: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        sortOrder: number;
        profileId: string;
        platform: string;
    }>;
    findAll(user: any): Promise<{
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
    create(user: any, body: z.infer<typeof createLinkSchema>): Promise<{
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
    findOne(user: any, id: string): Promise<{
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
    update(user: any, id: string, body: z.infer<typeof updateLinkSchema>): Promise<{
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
    remove(user: any, id: string): Promise<{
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
}
export {};
