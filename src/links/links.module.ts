import { Module } from '@nestjs/common';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';
import { LinksRepository } from './links.repository';
import { CategoriesRepository } from './categories.repository';
import { SocialLinksRepository } from './social-links.repository';

@Module({
  controllers: [LinksController],
  providers: [
    LinksService,
    LinksRepository,
    CategoriesRepository,
    SocialLinksRepository,
  ],
  exports: [
    LinksService,
    LinksRepository,
    CategoriesRepository,
    SocialLinksRepository,
  ],
})
export class LinksModule {}
