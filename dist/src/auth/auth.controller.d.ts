import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    private getHeaders;
    private parseBody;
    private sanitizeUser;
    private isDbConnectionError;
    register(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    signUp(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    private handleRegister;
    private provisionDefaultWorkspaceAndProfile;
    login(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    logout(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getSession(req: any): Promise<{
        user: any;
        session: any;
    }>;
    verifyEmail(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    forgotPassword(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    resetPassword(req: Request, body: any, res: Response): Promise<Response<any, Record<string, any>>>;
    handleAuth(req: Request, res: Response): Promise<void>;
}
