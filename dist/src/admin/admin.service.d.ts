import { DatabaseService } from "../database/database.service";
export declare class AdminService {
    private readonly db;
    constructor(db: DatabaseService);
    getDashboardStats(): Promise<{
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
    listUsers(params: {
        page?: number;
        limit?: number;
        search?: string;
        role?: string;
        status?: string;
    }): Promise<{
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
    updateUser(id: string, actorId: string, data: {
        name?: string;
        phone?: string;
        username?: string;
    }): Promise<{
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
    updateUserStatus(id: string, actorId: string, status: 'active' | 'suspended'): Promise<{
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
    updateUserRole(id: string, actorId: string, role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'): Promise<{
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
    listSubscriptions(page?: number, limit?: number): Promise<{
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
    listPayments(page?: number, limit?: number): Promise<{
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
