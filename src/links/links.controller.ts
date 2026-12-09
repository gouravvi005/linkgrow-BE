import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '@/auth/guards/auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { LinksService } from './links.service';

const createLinkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(160),
  url: z.string().url('Valid URL is required'),
  categoryId: z.string().uuid().optional().nullable(),
  thumbnailUrl: z.string().url().optional().nullable(),
  isPinned: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  settings: z.record(z.string(), z.any()).optional().nullable(),
});

const updateLinkSchema = createLinkSchema.partial().extend({
  isArchived: z.boolean().optional(),
});

const categorySchema = z.object({
  name: z.string().min(1).max(80),
  sortOrder: z.number().int().optional(),
});

const socialLinkSchema = z.object({
  platform: z.string().min(1).max(40),
  url: z.string().url('Valid URL is required'),
  sortOrder: z.number().int().optional(),
});

@Controller('links')
@UseGuards(AuthGuard)
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @Get('categories')
  async getCategories(@CurrentUser() user: any) {
    return this.linksService.getCategories(user.id);
  }

  @Post('categories')
  async createCategory(
    @CurrentUser() user: any,
    @Body(new ZodValidationPipe(categorySchema))
    body: z.infer<typeof categorySchema>,
  ) {
    return this.linksService.createCategory(user.id, body);
  }

  @Patch('categories/:id')
  async updateCategory(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(categorySchema.partial()))
    body: Partial<z.infer<typeof categorySchema>>,
  ) {
    return this.linksService.updateCategory(user.id, id, body);
  }

  @Delete('categories/:id')
  async deleteCategory(@CurrentUser() user: any, @Param('id') id: string) {
    return this.linksService.deleteCategory(user.id, id);
  }

  @Get('social')
  async getSocialLinks(@CurrentUser() user: any) {
    return this.linksService.getSocialLinks(user.id);
  }

  @Post('social')
  async createSocialLink(
    @CurrentUser() user: any,
    @Body(new ZodValidationPipe(socialLinkSchema))
    body: z.infer<typeof socialLinkSchema>,
  ) {
    return this.linksService.createSocialLink(user.id, body);
  }

  @Patch('social/:id')
  async updateSocialLink(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(socialLinkSchema.partial()))
    body: Partial<z.infer<typeof socialLinkSchema>>,
  ) {
    return this.linksService.updateSocialLink(user.id, id, body);
  }

  @Delete('social/:id')
  async deleteSocialLink(@CurrentUser() user: any, @Param('id') id: string) {
    return this.linksService.deleteSocialLink(user.id, id);
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    return this.linksService.findAllForUser(user.id);
  }

  @Post()
  async create(
    @CurrentUser() user: any,
    @Body(new ZodValidationPipe(createLinkSchema))
    body: z.infer<typeof createLinkSchema>,
  ) {
    return this.linksService.createForUser(user.id, body);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.linksService.findOneForUser(user.id, id);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateLinkSchema))
    body: z.infer<typeof updateLinkSchema>,
  ) {
    return this.linksService.updateForUser(user.id, id, body);
  }

  @Delete(':id')
  async remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.linksService.deleteForUser(user.id, id);
  }
}
