import { Injectable } from '@nestjs/common';
import { BaseRepository } from '@/database/base.repository';
import { DatabaseService } from '@/database/database.service';
import { SocialLink, Prisma } from '@prisma/client';

@Injectable()
export class SocialLinksRepository extends BaseRepository<
  SocialLink,
  Prisma.SocialLinkCreateInput,
  Prisma.SocialLinkUpdateInput
> {
  constructor(db: DatabaseService) {
    super(db, db.socialLink);
  }

  async findByProfileId(profileId: string): Promise<SocialLink[]> {
    return this.db.socialLink.findMany({
      where: { profileId, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
    });
  }
}
