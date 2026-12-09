import { Injectable } from '@nestjs/common';
import { DatabaseService } from '@/database/database.service';

@Injectable()
export class DashboardService {
  constructor(private readonly db: DatabaseService) {}

  async getOverview(userId: string) {
    const memberships = await this.db.workspaceMember.findMany({
      where: { userId },
      select: { workspaceId: true },
    });
    const workspaceIds = memberships.map((m) => m.workspaceId);

    const profiles = workspaceIds.length
      ? await this.db.profile.findMany({
          where: { workspaceId: { in: workspaceIds }, deletedAt: null },
          select: { id: true, viewsCount: true, username: true, title: true },
        })
      : [];

    const profileIds = profiles.map((p) => p.id);

    const [totalLinks, totalClicks, subscription, notifications, recentClicks] =
      await Promise.all([
        profileIds.length
          ? this.db.link.count({
              where: { profileId: { in: profileIds }, deletedAt: null },
            })
          : 0,
        profileIds.length
          ? this.db.clickEvent.count({
              where: { profileId: { in: profileIds } },
            })
          : 0,
        workspaceIds.length
          ? this.db.subscription.findFirst({
              where: { workspaceId: { in: workspaceIds }, deletedAt: null },
              orderBy: { createdAt: 'desc' },
              include: { plan: true },
            })
          : null,
        this.db.notification.findMany({
          where: { userId, deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        profileIds.length
          ? this.db.clickEvent.findMany({
              where: { profileId: { in: profileIds } },
              orderBy: { createdAt: 'desc' },
              take: 10,
              include: { link: { select: { title: true, url: true } } },
            })
          : [],
      ]);

    const profileViews = profiles.reduce(
      (acc, p) => acc + (p.viewsCount || 0),
      0,
    );

    return {
      totalLinks,
      totalClicks,
      profileViews,
      profile: profiles[0] ?? null,
      subscription,
      notifications,
      recentClicks,
    };
  }

  async getActivity(userId: string) {
    const [auditLogs, notifications] = await Promise.all([
      this.db.auditLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.db.notification.findMany({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    return {
      auditLogs,
      notifications,
    };
  }
}
