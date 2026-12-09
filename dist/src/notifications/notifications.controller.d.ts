import { DatabaseService } from "../database/database.service";
export declare class NotificationsController {
    private readonly db;
    constructor(db: DatabaseService);
    list(user: any, page?: string, limit?: string): Promise<{
        items: {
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
        unreadCount: number;
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    markAsRead(user: any, id: string): Promise<{
        type: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        userId: string;
        title: string;
        message: string;
        readAt: Date | null;
    }>;
}
