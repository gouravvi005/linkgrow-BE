import { z } from 'zod';
import { AdminService } from './admin.service';
declare const updateUserSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    username: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const updateStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        active: "active";
        suspended: "suspended";
    }>;
}, z.core.$strip>;
declare const updateRoleSchema: z.ZodObject<{
    role: z.ZodEnum<{
        SUPER_ADMIN: "SUPER_ADMIN";
        ADMIN: "ADMIN";
        USER: "USER";
    }>;
}, z.core.$strip>;
export declare class AdminUsersController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<{
        totalUsers: number;
        newUsers: number;
        verifiedUsers: number;
        activeUsers: number;
        suspendedUsers: number;
        totalSubscriptions: number;
        activePremiumUsers: number;
        totalRevenue: number;
        recentRegistrations: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            role: string;
            username: string | null;
            email: string;
            emailVerified: boolean;
            phone: string | null;
            provider: string | null;
            image: string | null;
            avatar: string | null;
            status: string;
            subscription: string;
            lastLogin: Date | null;
        }[];
        recentActivities: ({
            user: {
                id: string;
                name: string;
                role: string;
                email: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            userId: string | null;
            workspaceId: string | null;
            ipAddress: string | null;
            userAgent: string | null;
            action: string;
            entityType: string;
            entityId: string | null;
            details: import("@prisma/client/runtime/client").JsonValue | null;
        })[];
    }>;
    listUsers(page?: string, limit?: string, search?: string, role?: string, status?: string): Promise<{
        items: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            role: string;
            username: string | null;
            email: string;
            emailVerified: boolean;
            phone: string | null;
            provider: string | null;
            image: string | null;
            avatar: string | null;
            status: string;
            subscription: string;
            lastLogin: Date | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUserDetails(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        memberships: ({
            role: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
            };
            workspace: {
                subscriptions: ({
                    plan: {
                        id: string;
                        name: string;
                        code: string;
                        description: string | null;
                        priceMonthly: number;
                        priceYearly: number;
                        currency: string;
                        stripePriceId: string | null;
                        razorpayPlanId: string | null;
                        features: import("@prisma/client/runtime/client").JsonValue;
                        createdAt: Date;
                        updatedAt: Date;
                        deletedAt: Date | null;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    deletedAt: Date | null;
                    provider: string;
                    status: string;
                    workspaceId: string;
                    providerSubscriptionId: string;
                    currentPeriodEnd: Date;
                    cancelAtPeriodEnd: boolean;
                    planId: string;
                })[];
                payments: {
                    id: string;
                    currency: string;
                    createdAt: Date;
                    updatedAt: Date;
                    deletedAt: Date | null;
                    provider: string;
                    status: string;
                    workspaceId: string;
                    amount: number;
                    providerPaymentId: string;
                    subscriptionId: string | null;
                }[];
            } & {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                slug: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            roleId: string;
            userId: string;
            workspaceId: string;
        })[];
        role: string;
        username: string | null;
        email: string;
        emailVerified: boolean;
        phone: string | null;
        provider: string | null;
        image: string | null;
        avatar: string | null;
        status: string;
        subscription: string;
        lastLogin: Date | null;
    }>;
    updateUser(id: string, actor: any, body: z.infer<typeof updateUserSchema>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        role: string;
        username: string | null;
        email: string;
        emailVerified: boolean;
        phone: string | null;
        provider: string | null;
        image: string | null;
        avatar: string | null;
        status: string;
        subscription: string;
        lastLogin: Date | null;
    }>;
    updateUserStatus(id: string, actor: any, body: z.infer<typeof updateStatusSchema>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        role: string;
        username: string | null;
        email: string;
        emailVerified: boolean;
        phone: string | null;
        provider: string | null;
        image: string | null;
        avatar: string | null;
        status: string;
        subscription: string;
        lastLogin: Date | null;
    }>;
    updateUserRole(id: string, actor: any, body: z.infer<typeof updateRoleSchema>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        role: string;
        username: string | null;
        email: string;
        emailVerified: boolean;
        phone: string | null;
        provider: string | null;
        image: string | null;
        avatar: string | null;
        status: string;
        subscription: string;
        lastLogin: Date | null;
    }>;
    listSubscriptions(page?: string, limit?: string): Promise<{
        items: ({
            plan: {
                id: string;
                name: string;
                code: string;
                description: string | null;
                priceMonthly: number;
                priceYearly: number;
                currency: string;
                stripePriceId: string | null;
                razorpayPlanId: string | null;
                features: import("@prisma/client/runtime/client").JsonValue;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
            };
            workspace: {
                id: string;
                name: string;
                slug: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            provider: string;
            status: string;
            workspaceId: string;
            providerSubscriptionId: string;
            currentPeriodEnd: Date;
            cancelAtPeriodEnd: boolean;
            planId: string;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    listPayments(page?: string, limit?: string): Promise<{
        items: ({
            workspace: {
                id: string;
                name: string;
                slug: string;
            };
        } & {
            id: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            provider: string;
            status: string;
            workspaceId: string;
            amount: number;
            providerPaymentId: string;
            subscriptionId: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
}
export {};
