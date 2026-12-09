import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { AdminService } from './admin.service';

const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(30).optional(),
  username: z.string().min(3).max(30).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
});

const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']),
});

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
export class AdminUsersController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  async listUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.listUsers({
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      search,
      role,
      status,
    });
  }

  @Get('users/:id')
  async getUserDetails(@Param('id') id: string) {
    return this.adminService.getUserDetails(id);
  }

  @Patch('users/:id')
  async updateUser(
    @Param('id') id: string,
    @CurrentUser() actor: any,
    @Body(new ZodValidationPipe(updateUserSchema))
    body: z.infer<typeof updateUserSchema>,
  ) {
    return this.adminService.updateUser(id, actor.id, body);
  }

  @Patch('users/:id/status')
  async updateUserStatus(
    @Param('id') id: string,
    @CurrentUser() actor: any,
    @Body(new ZodValidationPipe(updateStatusSchema))
    body: z.infer<typeof updateStatusSchema>,
  ) {
    return this.adminService.updateUserStatus(id, actor.id, body.status);
  }

  @Patch('users/:id/role')
  @Roles('SUPER_ADMIN')
  async updateUserRole(
    @Param('id') id: string,
    @CurrentUser() actor: any,
    @Body(new ZodValidationPipe(updateRoleSchema))
    body: z.infer<typeof updateRoleSchema>,
  ) {
    return this.adminService.updateUserRole(id, actor.id, body.role);
  }

  @Get('subscriptions')
  async listSubscriptions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listSubscriptions(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Get('payments')
  async listPayments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listPayments(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }
}
