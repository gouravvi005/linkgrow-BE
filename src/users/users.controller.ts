import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { UsersService } from './users.service';

const updateMeSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Username must be alphanumeric or underscore')
    .optional(),
  phone: z.string().max(30).optional(),
  avatar: z.string().max(500).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: any) {
    return this.usersService.getUserById(user.id);
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: any,
    @Body(new ZodValidationPipe(updateMeSchema))
    body: z.infer<typeof updateMeSchema>,
  ) {
    return this.usersService.updateMe(user.id, body);
  }

  @Patch('me/password')
  async changePassword(
    @CurrentUser() user: any,
    @Body(new ZodValidationPipe(changePasswordSchema))
    body: z.infer<typeof changePasswordSchema>,
  ) {
    return this.usersService.changePassword(
      user.id,
      body.currentPassword,
      body.newPassword,
    );
  }

  @Delete('me')
  async deleteMe(@CurrentUser() user: any) {
    return this.usersService.deleteMe(user.id);
  }
}
