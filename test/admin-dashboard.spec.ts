import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminService } from '../src/admin/admin.service';
import { DashboardService } from '../src/dashboard/dashboard.service';

describe('AdminService & DashboardService', () => {
  let mockDb: any;

  beforeEach(() => {
    mockDb = {
      user: {
        count: vi.fn().mockResolvedValue(10),
        findMany: vi.fn().mockResolvedValue([]),
        findFirst: vi.fn().mockResolvedValue({
          id: 'u2',
          email: 'u2@test.com',
          role: 'USER',
          status: 'active',
        }),
        update: vi.fn().mockResolvedValue({ id: 'u2', status: 'suspended' }),
      },
      subscription: {
        count: vi.fn().mockResolvedValue(3),
        findFirst: vi.fn().mockResolvedValue(null),
      },
      payment: {
        aggregate: vi.fn().mockResolvedValue({ _sum: { amount: 199 } }),
      },
      auditLog: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({}),
      },
      session: { deleteMany: vi.fn().mockResolvedValue({}) },
      workspaceMember: {
        findMany: vi.fn().mockResolvedValue([{ workspaceId: 'ws1' }]),
      },
      profile: {
        findMany: vi
          .fn()
          .mockResolvedValue([
            { id: 'p1', viewsCount: 42, username: 'alex', title: 'Alex' },
          ]),
      },
      link: { count: vi.fn().mockResolvedValue(5) },
      clickEvent: {
        count: vi.fn().mockResolvedValue(120),
        findMany: vi.fn().mockResolvedValue([]),
      },
      notification: { findMany: vi.fn().mockResolvedValue([]) },
    };
  });

  it('AdminService returns aggregated dashboard metrics', async () => {
    const service = new AdminService(mockDb);
    const stats = await service.getDashboardStats();

    expect(stats.totalUsers).toBe(10);
    expect(stats.totalRevenue).toBe(199);
    expect(stats.totalSubscriptions).toBe(3);
  });

  it('AdminService lists users with search, filters, and pagination', async () => {
    const service = new AdminService(mockDb);
    const result = await service.listUsers({
      page: 2,
      limit: 5,
      search: 'alex',
      role: 'USER',
      status: 'active',
    });

    expect(result.pagination.page).toBe(2);
    expect(result.pagination.limit).toBe(5);
    expect(mockDb.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
      }),
    );
  });

  it('AdminService revokes sessions when suspending a user', async () => {
    const service = new AdminService(mockDb);
    await service.updateUserStatus('u2', 'admin1', 'suspended');

    expect(mockDb.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'u2' },
    });
    expect(mockDb.auditLog.create).toHaveBeenCalledOnce();
  });

  it('DashboardService computes real user overview counts', async () => {
    const service = new DashboardService(mockDb);
    const overview = await service.getOverview('u1');

    expect(overview.totalLinks).toBe(5);
    expect(overview.totalClicks).toBe(120);
    expect(overview.profileViews).toBe(42);
  });
});
