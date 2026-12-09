import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { DatabaseService } from '@/database/database.service';

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async list(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(1, Number(page) || 1);
    const take = Math.min(50, Math.max(1, Number(limit) || 20));
    const skip = (p - 1) * take;

    const [items, total, unreadCount] = await Promise.all([
      this.db.notification.findMany({
        where: { userId: user.id, deletedAt: null },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.db.notification.count({
        where: { userId: user.id, deletedAt: null },
      }),
      this.db.notification.count({
        where: { userId: user.id, deletedAt: null, readAt: null },
      }),
    ]);

    return {
      items,
      unreadCount,
      pagination: {
        page: p,
        limit: take,
        total,
        totalPages: Math.ceil(total / take) || 1,
      },
    };
  }

  @Patch(':id/read')
  async markAsRead(@CurrentUser() user: any, @Param('id') id: string) {
    const existing = await this.db.notification.findFirst({
      where: { id, userId: user.id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Notification not found');
    }

    return this.db.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });
  }
}
