import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthController } from '../src/auth/auth.controller';

function createMockResponse() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as any,
    setHeader(key: string, val: string) {
      this.headers[key] = val;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthService: any;

  beforeEach(() => {
    mockAuthService = {
      db: {
        user: {
          findUnique: vi.fn(),
          update: vi.fn(),
        },
        verification: {
          findFirst: vi.fn(),
          delete: vi.fn(),
        },
        $transaction: vi.fn(),
      },
      auth: {
        api: {
          signUpEmail: vi.fn(),
          signInEmail: vi.fn(),
          signOut: vi.fn(),
          forgetPassword: vi.fn(),
          resetPassword: vi.fn(),
        },
      },
    };
    controller = new AuthController(mockAuthService);
  });

  it('registers a new user and returns 201 without password hash', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue(null);
    mockAuthService.auth.api.signUpEmail.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        user: {
          id: 'u1',
          email: 'new@example.com',
          name: 'New User',
          password: 'hashed_secret_should_be_stripped',
        },
        session: { token: 'tok_123' },
      }),
    });
    mockAuthService.db.$transaction.mockResolvedValue(undefined);

    const req: any = {
      headers: {},
      body: {
        name: 'New User',
        email: 'new@example.com',
        password: 'Password123!',
      },
    };
    const res = createMockResponse();

    await controller.register(req, req.body, res);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('new@example.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'dup@example.com',
    });

    const req: any = {
      headers: {},
      body: { name: 'Dup', email: 'dup@example.com', password: 'Password123!' },
    };
    const res = createMockResponse();

    await controller.register(req, req.body, res);

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects login with unregistered email with 401', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue(null);

    const req: any = {
      headers: {},
      body: { email: 'missing@example.com', password: 'Password123!' },
    };
    const res = createMockResponse();

    await controller.login(req, req.body, res);

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects suspended user login with 403', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue({
      id: 'u2',
      email: 'suspended@example.com',
      status: 'suspended',
      role: 'USER',
    });

    const req: any = {
      headers: {},
      body: { email: 'suspended@example.com', password: 'Password123!' },
    };
    const res = createMockResponse();

    await controller.login(req, req.body, res);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/suspended/i);
  });

  it('rejects incorrect password login with 401', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'user@example.com',
      status: 'active',
      role: 'USER',
    });
    mockAuthService.auth.api.signInEmail.mockResolvedValue({
      ok: false,
      status: 401,
      headers: new Headers(),
      json: async () => ({ message: 'Invalid email or password' }),
    });

    const req: any = {
      headers: {},
      body: { email: 'user@example.com', password: 'wrong' },
    };
    const res = createMockResponse();

    await controller.login(req, req.body, res);

    expect(res.statusCode).toBe(401);
  });

  it('logs in active registered user and updates lastLogin', async () => {
    mockAuthService.db.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'user@example.com',
      status: 'active',
      role: 'USER',
      password: 'hashed_password',
    });
    mockAuthService.auth.api.signInEmail.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        user: { id: 'u1', email: 'user@example.com', name: 'User' },
        token: 'session_tok_abc',
      }),
    });
    mockAuthService.db.user.update.mockResolvedValue({});

    const req: any = {
      headers: {},
      body: { email: 'user@example.com', password: 'Password123!' },
    };
    const res = createMockResponse();

    await controller.login(req, req.body, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBe('session_tok_abc');
    expect(res.body.data.user.password).toBeUndefined();
    expect(mockAuthService.db.user.update).toHaveBeenCalledOnce();
  });

  it('returns 503 when database connection fails', async () => {
    const connErr: any = new Error('connect ECONNREFUSED 127.0.0.1:5432');
    connErr.code = 'ECONNREFUSED';
    mockAuthService.db.user.findUnique.mockRejectedValue(connErr);

    const req: any = {
      headers: {},
      body: { email: 'user@example.com', password: 'Password123!' },
    };
    const res = createMockResponse();

    await controller.login(req, req.body, res);

    expect(res.statusCode).toBe(503);
    expect(res.body.success).toBe(false);
  });
});
