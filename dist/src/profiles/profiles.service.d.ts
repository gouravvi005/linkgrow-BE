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
export declare class ProfilesService {
    readonly profilesRepository: ProfilesRepository;
    private readonly logger;
    constructor(profilesRepository: ProfilesRepository);
    getMyProfile(userId?: string): Promise<any>;
    findByUsername(username: string): Promise<any>;
    findById(id: string): Promise<any>;
    getAllProfiles(): Promise<any[]>;
    createProfile(data: any, userId?: string): Promise<any>;
    updateProfile(id: string | undefined, data: any, userId?: string): Promise<any>;
    toggleStatus(id: string): Promise<any>;
    deleteProfile(id: string): Promise<any>;
}
