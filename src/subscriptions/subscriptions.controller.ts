import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { DatabaseService } from '@/database/database.service';

@Controller('subscriptions')
@UseGuards(AuthGuard)
export class SubscriptionsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async listPlansAndSubscriptions(@CurrentUser() user: any) {
    const memberships = await this.db.workspaceMember.findMany({
      where: { userId: user.id },
      select: { workspaceId: true },
    });
    const workspaceIds = memberships.map((m) => m.workspaceId);

    const [plans, subscriptions] = await Promise.all([
      this.db.plan.findMany({
        where: { deletedAt: null },
        orderBy: { priceMonthly: 'asc' },
      }),
      workspaceIds.length
        ? this.db.subscription.findMany({
            where: { workspaceId: { in: workspaceIds }, deletedAt: null },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
          })
        : [],
    ]);

    return { plans, subscriptions };
  }

  @Get('current')
  async getCurrent(@CurrentUser() user: any) {
    const memberships = await this.db.workspaceMember.findMany({
      where: { userId: user.id },
      select: { workspaceId: true },
    });
    const workspaceIds = memberships.map((m) => m.workspaceId);

    if (!workspaceIds.length) {
      return null;
    }

    return this.db.subscription.findFirst({
      where: { workspaceId: { in: workspaceIds }, deletedAt: null },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
