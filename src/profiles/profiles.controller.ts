import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { ProfilesService } from './profiles.service';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyProfile(@Req() req: any) {
    const userId = req.user?.id || req.session?.userId;
    return this.profilesService.getMyProfile(userId);
  }

  @Get('handle/:username')
  async findByUsername(@Param('username') username: string) {
    return this.profilesService.findByUsername(username);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async findById(@Param('id') id: string) {
    return this.profilesService.findById(id);
  }

  @Get()
  @UseGuards(AuthGuard)
  async findAll() {
    return this.profilesService.getAllProfiles();
  }

  @Post()
  @UseGuards(AuthGuard)
  async createProfile(@Body() body: any, @Req() req: any) {
    const userId = req.user?.id || req.session?.userId;
    return this.profilesService.createProfile(body, userId);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyProfile(@Body() body: any, @Req() req: any) {
    const userId = req.user?.id || req.session?.userId;
    return this.profilesService.updateProfile(undefined, body, userId);
  }

  @Patch(':id/toggle-status')
  @UseGuards(AuthGuard)
  async toggleStatus(@Param('id') id: string) {
    return this.profilesService.toggleStatus(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  async updateProfile(
    @Param('id') id: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.session?.userId;
    return this.profilesService.updateProfile(id, body, userId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteProfile(@Param('id') id: string) {
    return this.profilesService.deleteProfile(id);
  }
}
