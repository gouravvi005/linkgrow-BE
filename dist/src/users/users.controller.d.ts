import { z } from 'zod';
import { UsersService } from './users.service';
declare const updateMeSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    username: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    avatar: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(user: any): Promise<{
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
    updateMe(user: any, body: z.infer<typeof updateMeSchema>): Promise<{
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
    changePassword(user: any, body: z.infer<typeof changePasswordSchema>): Promise<{
        message: string;
    }>;
    deleteMe(user: any): Promise<{
        message: string;
    }>;
}
export {};
