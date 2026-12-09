import {
  Controller,
  All,
  Get,
  Post,
  Req,
  Res,
  Body,
  UseGuards,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { json } from 'express';
import { z } from 'zod';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';

const registerSchema = z.object({
  userName: z.string().min(1).max(100).optional(),
  name: z.string().min(1).max(100).optional(),
  fullName: z.string().min(1).max(100).optional(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),
  email: z.string().email().optional(),
  corporateEmail: z.string().email().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().max(30).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private getHeaders(req: Request): Headers {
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

  private parseBody(req: Request, body: any): Promise<any> {
    if (body && Object.keys(body).length > 0) {
      return Promise.resolve(body);
    }
    if (req.body && Object.keys(req.body).length > 0) {
      return Promise.resolve(req.body);
    }
    return new Promise((resolve) => {
      json()(req, {} as Response, () => {
        resolve(req.body || {});
      });
    });
  }

  private sanitizeUser(user: any) {
    if (!user) return null;
    const { password: _pwd, ...safeUser } = user;
    return safeUser;
  }

  private isDbConnectionError(err: any): boolean {
    const msg = String(err?.message || err || '').toLowerCase();
    return (
      msg.includes('econnrefused') ||
      msg.includes('connection terminated') ||
      msg.includes('connect') ||
      msg.includes('database') ||
      err?.code === 'ECONNREFUSED' ||
      err?.code === 'P1001'
    );
  }

  @Post('register')
  async register(@Req() req: Request, @Body() body: any, @Res() res: Response) {
    return this.handleRegister(req, body, res);
  }

  @Post('signup')
  async signUp(@Req() req: Request, @Body() body: any, @Res() res: Response) {
    return this.handleRegister(req, body, res);
  }

  private async handleRegister(req: Request, body: any, res: Response) {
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

      const name =
        dataInput.name ||
        dataInput.fullName ||
        dataInput.userName ||
        email.split('@')[0];
      const baseUsername = (
        dataInput.username ||
        dataInput.userName ||
        email.split('@')[0]
      )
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
      } catch (err: any) {
        if (this.isDbConnectionError(err)) {
          return res.status(503).json({
            success: false,
            message:
              'Database service unavailable. Please start PostgreSQL and run migrations.',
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

        response.headers.forEach((val: string, key: string) => {
          res.setHeader(key, val);
        });

        const data = await response.json();

        if (!response.ok) {
          return res.status(response.status).json({
            success: false,
            message: data?.message || 'Registration failed',
          });
        }

        // Provision default workspace, membership, and bio profile in PostgreSQL
        if (data?.user?.id) {
          try {
            await this.provisionDefaultWorkspaceAndProfile(
              data.user.id,
              name,
              username,
            );
          } catch {
            // Non-fatal if workspace provisioning partially fails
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
      } catch (err: any) {
        if (this.isDbConnectionError(err)) {
          return res.status(503).json({
            success: false,
            message:
              'Database service unavailable. Please start PostgreSQL and run migrations.',
          });
        }
        return res.status(400).json({
          success: false,
          message: err?.message || 'Registration failed',
        });
      }
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        message: err?.message || 'Invalid registration request',
      });
    }
  }

  private async provisionDefaultWorkspaceAndProfile(
    userId: string,
    name: string,
    username: string,
  ) {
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

  @Post('login')
  async login(@Req() req: Request, @Body() body: any, @Res() res: Response) {
    try {
      const rawBody = await this.parseBody(req, body);
      const parsed = loginSchema.safeParse(rawBody);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message:
            parsed.error.issues[0]?.message ||
            'Email and password are required',
        });
      }

      const email = parsed.data.email.toLowerCase().trim();
      const password = parsed.data.password;

      let dbUser: any;
      try {
        dbUser = await this.authService.db.user.findUnique({
          where: { email },
        });
      } catch (err: any) {
        if (this.isDbConnectionError(err)) {
          return res.status(503).json({
            success: false,
            message:
              'Database service unavailable. Please start PostgreSQL and run migrations.',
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

      response.headers.forEach((val: string, key: string) => {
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
    } catch (err: any) {
      if (this.isDbConnectionError(err)) {
        return res.status(503).json({
          success: false,
          message:
            'Database service unavailable. Please start PostgreSQL and run migrations.',
        });
      }
      return res.status(401).json({
        success: false,
        message: err?.message || 'Invalid credentials',
      });
    }
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res() res: Response) {
    try {
      const response = await this.authService.auth.api.signOut({
        headers: this.getHeaders(req),
        asResponse: true,
      });

      response.headers.forEach((val: string, key: string) => {
        res.setHeader(key, val);
      });

      const data = await response.json().catch(() => ({}));
      return res.status(response.ok ? 200 : response.status).json({
        success: response.ok,
        message: 'Logged out successfully',
        data,
      });
    } catch {
      return res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    }
  }

  @Get('session')
  @UseGuards(AuthGuard)
  async getSession(@Req() req: any) {
    return {
      user: this.sanitizeUser(req.user),
      session: req.session,
    };
  }

  @Post('verify-email')
  async verifyEmail(
    @Req() req: Request,
    @Body() body: any,
    @Res() res: Response,
  ) {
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
    } catch (err: any) {
      if (this.isDbConnectionError(err)) {
        throw new ServiceUnavailableException('Database unavailable');
      }
      return res.status(400).json({
        success: false,
        message: err?.message || 'Verification failed',
      });
    }
  }

  @Post('forgot-password')
  async forgotPassword(
    @Req() req: Request,
    @Body() body: any,
    @Res() res: Response,
  ) {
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
          redirectTo:
            parsedBody?.redirectTo || 'http://localhost:3000/reset-password',
        },
        headers: this.getHeaders(req),
        asResponse: true,
      });

      response.headers.forEach((val: string, key: string) => {
        res.setHeader(key, val);
      });

      const data = await response.json();
      return res.status(response.status).json(data);
    } catch (err: any) {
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

  @Post('reset-password')
  async resetPassword(
    @Req() req: Request,
    @Body() body: any,
    @Res() res: Response,
  ) {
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

      response.headers.forEach((val: string, key: string) => {
        res.setHeader(key, val);
      });

      const data = await response.json();
      return res.status(response.status).json(data);
    } catch (err: any) {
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

  @All('*')
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    return this.authService.handler(req, res);
  }
}
