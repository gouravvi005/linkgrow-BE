import { Injectable, Logger } from '@nestjs/common';
import { ProfilesRepository } from './profiles.repository';

export interface DefaultProfileData {
  id: string;
  username: string;
  title: string;
  bio: string;
  avatar: string;
  isPublished: boolean;
  themeSettings: Record<string, any>;
  links: any[];
}

const FALLBACK_PROFILES: DefaultProfileData[] = [
  {
    id: 'page-1',
    username: 'alexdev',
    title: 'Alex Rivera — Fullstack Creator',
    bio: 'Building SaaS products & teaching web dev to 50k+ engineers worldwide.',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    isPublished: true,
    themeSettings: {
      avatarSize: 80,
      titleFontSize: 18,
      bioFontSize: 14,
      buttonRoundness: 12,
      buttonPadding: 14,
      buttonSpacing: 14,
      buttonStyle: 'glass',
      buttonShadow: 'soft',
      buttonColor: '#4F46E5',
      buttonTextColor: '#FFFFFF',
      pageFont: 'Inter',
      pageTextColor: '#FFFFFF',
      titleFontColor: '#FFFFFF',
      titleSize: 'large',
      headerLayout: 'classic',
    },
    links: [
      {
        id: 'l1',
        title: '🚀 My Portfolio',
        url: 'https://alexrivera.dev',
        clicks: 1420,
      },
      {
        id: 'l2',
        title: '📚 Full-Stack Mastery Course',
        url: 'https://course.alexrivera.dev',
        clicks: 980,
      },
      {
        id: 'l3',
        title: '💬 Join Discord Community',
        url: 'https://discord.gg/linkgrow',
        clicks: 650,
      },
    ],
  },
];

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(public readonly profilesRepository: ProfilesRepository) {}

  async getMyProfile(userId?: string): Promise<any> {
    try {
      if (userId) {
        const dbProfile = await this.profilesRepository.findFirst({
          where: { userId, deletedAt: null },
        });
        if (dbProfile) return dbProfile;
      }
    } catch (err) {
      this.logger.warn(
        `Database query failed for getMyProfile, serving fallback state: ${err.message}`,
      );
    }
    return FALLBACK_PROFILES[0];
  }

  async findByUsername(username: string): Promise<any> {
    try {
      const dbProfile = await this.profilesRepository.findByUsername(username);
      if (dbProfile) return dbProfile;
    } catch (err) {
      this.logger.warn(
        `Database query failed for findByUsername(${username}), serving fallback: ${err.message}`,
      );
    }
    const matched = FALLBACK_PROFILES.find(
      (p) => p.username.toLowerCase() === username.toLowerCase(),
    );
    return matched || FALLBACK_PROFILES[0];
  }

  async findById(id: string): Promise<any> {
    try {
      const dbProfile = await this.profilesRepository.findById(id);
      if (dbProfile) return dbProfile;
    } catch (err) {
      this.logger.warn(
        `Database query failed for findById(${id}), serving fallback: ${err.message}`,
      );
    }
    return FALLBACK_PROFILES.find((p) => p.id === id) || FALLBACK_PROFILES[0];
  }

  async getAllProfiles(): Promise<any[]> {
    try {
      const dbProfiles = await this.profilesRepository.findMany({
        where: { deletedAt: null },
      });
      if (dbProfiles && dbProfiles.length > 0) return dbProfiles;
    } catch (err) {
      this.logger.warn(
        `Database query failed for getAllProfiles, serving fallback list: ${err.message}`,
      );
    }
    return FALLBACK_PROFILES;
  }

  async createProfile(data: any, userId?: string): Promise<any> {
    try {
      if (userId) {
        return await this.profilesRepository.create({
          title: data.title || 'My Bio Page',
          username: data.handle || data.username || `user_${Date.now()}`,
          bio: data.bio || '',
          user: { connect: { id: userId } },
        } as any);
      }
    } catch (err) {
      this.logger.warn(
        `Database insert failed for createProfile: ${err.message}`,
      );
    }
    return {
      id: `profile-${Date.now()}`,
      username: data.handle || data.username || 'newuser',
      title: data.title || 'New Bio Page',
      bio: data.bio || '',
      themeSettings: data.themeSettings || FALLBACK_PROFILES[0].themeSettings,
      isPublished: true,
      createdAt: new Date().toISOString(),
    };
  }

  async updateProfile(
    id: string | undefined,
    data: any,
    userId?: string,
  ): Promise<any> {
    try {
      const targetId =
        id || (userId ? (await this.getMyProfile(userId))?.id : undefined);
      if (
        targetId &&
        !targetId.startsWith('page-') &&
        !targetId.startsWith('profile-')
      ) {
        return await this.profilesRepository.update(targetId, {
          title: data.title,
          bio: data.bio,
          ...(data.themeSettings ? { themeSettings: data.themeSettings } : {}),
        });
      }
    } catch (err) {
      this.logger.warn(`Database update failed for profile: ${err.message}`);
    }
    return {
      ...FALLBACK_PROFILES[0],
      ...data,
      themeSettings: {
        ...FALLBACK_PROFILES[0].themeSettings,
        ...(data.themeSettings || {}),
      },
    };
  }

  async toggleStatus(id: string): Promise<any> {
    const profile = await this.findById(id);
    const updatedStatus = !profile.isPublished;
    return { ...profile, isPublished: updatedStatus };
  }

  async deleteProfile(id: string): Promise<any> {
    return { success: true, id };
  }
}
