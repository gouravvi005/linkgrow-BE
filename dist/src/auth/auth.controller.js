"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const express_1 = require("express");
const zod_1 = require("zod");
const auth_service_1 = require("./auth.service");
const auth_guard_1 = require("./guards/auth.guard");
const registerSchema = zod_1.z.object({
    userName: zod_1.z.string().min(1).max(100).optional(),
    name: zod_1.z.string().min(1).max(100).optional(),
    fullName: zod_1.z.string().min(1).max(100).optional(),
    username: zod_1.z
        .string()
        .min(3)
        .max(30)
        .regex(/^[a-zA-Z0-9_]+$/)
        .optional(),
    email: zod_1.z.string().email().optional(),
    corporateEmail: zod_1.z.string().email().optional(),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    phone: zod_1.z.string().max(30).optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Valid email is required'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    getHeaders(req) {
        const headers = new Headers();
        if (req && req.headers) {
            Object.entries(req.headers).forEach(([key, val]) => {
                if (val) {
                    headers.append(key, Array.isArray(val) ? val.join(',') : val);
                }
            });
        }
        return headers;
    }
    parseBody(req, body) {
        if (body && Object.keys(body).length > 0) {
            return Promise.resolve(body);
        }
        if (req.body && Object.keys(req.body).length > 0) {
            return Promise.resolve(req.body);
        }
        return new Promise((resolve) => {
            (0, express_1.json)()(req, {}, () => {
                resolve(req.body || {});
            });
        });
    }
    sanitizeUser(user) {
        if (!user)
            return null;
        const { password: _pwd, ...safeUser } = user;
        return safeUser;
    }
    isDbConnectionError(err) {
        const msg = String(err?.message || err || '').toLowerCase();
        return (msg.includes('econnrefused') ||
            msg.includes('connection terminated') ||
            msg.includes('connect') ||
            msg.includes('database') ||
            err?.code === 'ECONNREFUSED' ||
            err?.code === 'P1001');
    }
    async register(req, body, res) {
        return this.handleRegister(req, body, res);
    }
    async signUp(req, body, res) {
        return this.handleRegister(req, body, res);
    }
    async handleRegister(req, body, res) {
        try {
            const rawBody = await this.parseBody(req, body);
            const parsed = registerSchema.safeParse(rawBody);
            if (!parsed.success) {
                return res.status(400).json({
                    success: false,
                    message: parsed.error.issues[0]?.message || 'Validation failed',
                    errors: parsed.error.issues,
                });
            }
            const dataInput = parsed.data;
            const email = (dataInput.email || dataInput.corporateEmail || '')
                .toLowerCase()
                .trim();
            if (!email) {
                return res
                    .status(400)
                    .json({ success: false, message: 'Email address is required' });
            }
            const name = dataInput.name ||
                dataInput.fullName ||
                dataInput.userName ||
                email.split('@')[0];
            const baseUsername = (dataInput.username ||
                dataInput.userName ||
                email.split('@')[0])
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, '_')
                .slice(0, 24);
            try {
                const existingUser = await this.authService.db.user.findUnique({
                    where: { email },
                });
                if (existingUser) {
                    return res.status(409).json({
                        success: false,
                        message: 'An account with this email already exists',
                    });
                }
            }
            catch (err) {
                if (this.isDbConnectionError(err)) {
                    return res.status(503).json({
                        success: false,
                        message: 'Database service unavailable. Please start PostgreSQL and run migrations.',
                    });
                }
                throw err;
            }
            try {
                const uniqueSuffix = Math.random().toString(36).slice(2, 6);
                const username = `${baseUsername}_${uniqueSuffix}`;
                const response = await this.authService.auth.api.signUpEmail({
                    body: {
                        email,
                        password: dataInput.password,
                        name,
                        username,
                        phone: dataInput.phone,
                        provider: 'credentials',
                        status: 'active',
                        role: 'USER',
                        subscription: 'free',
                    },
                    headers: this.getHeaders(req),
                    asResponse: true,
                });
                response.headers.forEach((val, key) => {
                    res.setHeader(key, val);
                });
                const data = await response.json();
                if (!response.ok) {
                    return res.status(response.status).json({
                        success: false,
                        message: data?.message || 'Registration failed',
                    });
                }
                if (data?.user?.id) {
                    try {
                        await this.provisionDefaultWorkspaceAndProfile(data.user.id, name, username);
                    }
                    catch {
                    }
                }
                return res.status(201).json({
                    success: true,
                    message: 'Registration successful',
                    data: {
                        user: this.sanitizeUser(data.user),
                        session: data.session ?? null,
                    },
                });
            }
            catch (err) {
                if (this.isDbConnectionError(err)) {
                    return res.status(503).json({
                        success: false,
                        message: 'Database service unavailable. Please start PostgreSQL and run migrations.',
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err?.message || 'Registration failed',
                });
            }
        }
        catch (err) {
            return res.status(400).json({
                success: false,
                message: err?.message || 'Invalid registration request',
            });
        }
    }
    async provisionDefaultWorkspaceAndProfile(userId, name, username) {
        await this.authService.db.$transaction(async (tx) => {
            const workspace = await tx.workspace.create({
                data: {
                    name: `${name}'s Workspace`,
                    slug: `${username}-${Date.now().toString(36)}`,
                },
            });
            let userRole = await tx.role.findUnique({ where: { name: 'USER' } });
            if (!userRole) {
                userRole = await tx.role.create({
                    data: { name: 'USER', description: 'Standard Workspace User' },
                });
            }
            await tx.workspaceMember.create({
                data: {
                    workspaceId: workspace.id,
                    userId,
                    roleId: userRole.id,
                },
            });
            await tx.profile.create({
                data: {
                    workspaceId: workspace.id,
                    username,
                    title: name,
                    bio: 'Welcome to my LinkGrow page.',
                    isPublished: true,
                },
            });
            await tx.notification.create({
                data: {
                    userId,
                    title: 'Welcome to LinkGrow!',
                    message: 'Your account and default workspace are ready.',
                    type: 'IN_APP',
                },
            });
        });
    }
    async login(req, body, res) {
        try {
            const rawBody = await this.parseBody(req, body);
            const parsed = loginSchema.safeParse(rawBody);
            if (!parsed.success) {
                return res.status(400).json({
                    success: false,
                    message: parsed.error.issues[0]?.message ||
                        'Email and password are required',
                });
            }
            const email = parsed.data.email.toLowerCase().trim();
            const password = parsed.data.password;
            let dbUser;
            try {
                dbUser = await this.authService.db.user.findUnique({
                    where: { email },
                });
            }
            catch (err) {
                if (this.isDbConnectionError(err)) {
                    return res.status(503).json({
                        success: false,
                        message: 'Database service unavailable. Please start PostgreSQL and run migrations.',
                    });
                }
                throw err;
            }
            if (!dbUser || dbUser.deletedAt) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password',
                });
            }
            if (dbUser.status === 'suspended') {
                return res.status(403).json({
                    success: false,
                    message: 'Your account has been suspended. Contact support.',
                });
            }
            const response = await this.authService.auth.api.signInEmail({
                body: { email, password },
                headers: this.getHeaders(req),
                asResponse: true,
            });
            response.headers.forEach((val, key) => {
                res.setHeader(key, val);
            });
            const data = await response.json();
            if (!response.ok || !data?.user) {
                return res.status(401).json({
                    success: false,
                    message: data?.message || 'Invalid email or password',
                });
            }
            await this.authService.db.user.update({
                where: { id: dbUser.id },
                data: { lastLogin: new Date() },
            });
            const safeUser = this.sanitizeUser({
                ...dbUser,
                ...data.user,
                role: dbUser.role,
                status: dbUser.status,
            });
            return res.status(200).json({
                success: true,
                message: 'Login successful',
                data: {
                    user: safeUser,
                    session: data.session ?? (data.token ? { token: data.token } : null),
                    token: data.token ?? data.session?.token ?? null,
                },
            });
        }
        catch (err) {
            if (this.isDbConnectionError(err)) {
                return res.status(503).json({
                    success: false,
                    message: 'Database service unavailable. Please start PostgreSQL and run migrations.',
                });
            }
            return res.status(401).json({
                success: false,
                message: err?.message || 'Invalid credentials',
            });
        }
    }
    async logout(req, res) {
        try {
            const response = await this.authService.auth.api.signOut({
                headers: this.getHeaders(req),
                asResponse: true,
            });
            response.headers.forEach((val, key) => {
                res.setHeader(key, val);
            });
            const data = await response.json().catch(() => ({}));
            return res.status(response.ok ? 200 : response.status).json({
                success: response.ok,
                message: 'Logged out successfully',
                data,
            });
        }
        catch {
            return res.status(200).json({
                success: true,
                message: 'Logged out successfully',
            });
        }
    }
    async getSession(req) {
        return {
            user: this.sanitizeUser(req.user),
            session: req.session,
        };
    }
    async verifyEmail(req, body, res) {
        try {
            const parsedBody = await this.parseBody(req, body);
            const token = parsedBody?.token;
            if (!token) {
                return res
                    .status(400)
                    .json({ success: false, message: 'Verification token is required' });
            }
            const verification = await this.authService.db.verification.findFirst({
                where: { value: token, expiresAt: { gt: new Date() } },
            });
            if (!verification) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired verification token',
                });
            }
            await this.authService.db.$transaction([
                this.authService.db.user.update({
                    where: { email: verification.identifier },
                    data: { emailVerified: true },
                }),
                this.authService.db.verification.delete({
                    where: { id: verification.id },
                }),
            ]);
            return res.status(200).json({
                success: true,
                message: 'Email verified successfully',
            });
        }
        catch (err) {
            if (this.isDbConnectionError(err)) {
                throw new common_1.ServiceUnavailableException('Database unavailable');
            }
            return res.status(400).json({
                success: false,
                message: err?.message || 'Verification failed',
            });
        }
    }
    async forgotPassword(req, body, res) {
        try {
            const parsedBody = await this.parseBody(req, body);
            const email = parsedBody?.email;
            if (!email) {
                return res
                    .status(400)
                    .json({ success: false, message: 'Email is required' });
            }
            const response = await this.authService.auth.api.forgetPassword({
                body: {
                    email,
                    redirectTo: parsedBody?.redirectTo || 'http://localhost:3000/reset-password',
                },
                headers: this.getHeaders(req),
                asResponse: true,
            });
            response.headers.forEach((val, key) => {
                res.setHeader(key, val);
            });
            const data = await response.json();
            return res.status(response.status).json(data);
        }
        catch (err) {
            if (this.isDbConnectionError(err)) {
                return res
                    .status(503)
                    .json({ success: false, message: 'Database unavailable' });
            }
            return res
                .status(400)
                .json({ success: false, message: err?.message || String(err) });
        }
    }
    async resetPassword(req, body, res) {
        try {
            const parsedBody = await this.parseBody(req, body);
            const newPassword = parsedBody?.newPassword || parsedBody?.password;
            const token = parsedBody?.token;
            if (!newPassword || !token) {
                return res.status(400).json({
                    success: false,
                    message: 'Token and newPassword are required',
                });
            }
            const response = await this.authService.auth.api.resetPassword({
                body: { newPassword, token },
                headers: this.getHeaders(req),
                asResponse: true,
            });
            response.headers.forEach((val, key) => {
                res.setHeader(key, val);
            });
            const data = await response.json();
            return res.status(response.status).json(data);
        }
        catch (err) {
            if (this.isDbConnectionError(err)) {
                return res
                    .status(503)
                    .json({ success: false, message: 'Database unavailable' });
            }
            return res
                .status(400)
                .json({ success: false, message: err?.message || String(err) });
        }
    }
    async handleAuth(req, res) {
        return this.authService.handler(req, res);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('signup'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signUp", null);
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('session'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getSession", null);
__decorate([
    (0, common_1.Post)('verify-email'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyEmail", null);
__decorate([
    (0, common_1.Post)('forgot-password'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.All)('*'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "handleAuth", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map