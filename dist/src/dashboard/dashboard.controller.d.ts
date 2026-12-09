import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getOverview(user: any): Promise<{
        totalLinks: number;
        totalClicks: number;
        profileViews: number;
        profile: {
            id: string;
            username: string;
            title: string | null;
            viewsCount: number;
        };
        subscription: ({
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
        }) | null;
        notifications: {
            type: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            userId: string;
            title: string;
            message: string;
            readAt: Date | null;
        }[];
        recentClicks: never[] | ({
            link: {
                url: string;
                title: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            profileId: string;
            visitorId: string;
            country: string | null;
            city: string | null;
            device: string | null;
            os: string | null;
            browser: string | null;
            referrer: string | null;
            utmSource: string | null;
            utmMedium: string | null;
            utmCampaign: string | null;
            linkId: string | null;
        })[];
    }>;
    getActivity(user: any): Promise<{
        auditLogs: {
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
        }[];
        notifications: {
            type: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            userId: string;
            title: string;
            message: string;
            readAt: Date | null;
        }[];
    }>;
}
