import { DatabaseService } from "../database/database.service";
export declare class SubscriptionsController {
    private readonly db;
    constructor(db: DatabaseService);
    listPlansAndSubscriptions(user: any): Promise<{
        plans: {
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
        }[];
        subscriptions: never[] | ({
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
    }>;
    getCurrent(user: any): Promise<({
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
    }) | null>;
}
