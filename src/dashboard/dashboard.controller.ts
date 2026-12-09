import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  async getOverview(@CurrentUser() user: any) {
    return this.dashboardService.getOverview(user.id);
  }

  @Get('activity')
  async getActivity(@CurrentUser() user: any) {
    return this.dashboardService.getActivity(user.id);
  }
}
