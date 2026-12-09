import { BaseRepository } from "../database/base.repository";
import { DatabaseService } from "../database/database.service";
import { SocialLink, Prisma } from '@prisma/client';
export declare class SocialLinksRepository extends BaseRepository<SocialLink, Prisma.SocialLinkCreateInput, Prisma.SocialLinkUpdateInput> {
    constructor(db: DatabaseService);
    findByProfileId(profileId: string): Promise<SocialLink[]>;
}
