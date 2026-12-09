import { ProfilesService } from './profiles.service';
export declare class ProfilesController {
    private readonly profilesService;
    constructor(profilesService: ProfilesService);
    getMyProfile(req: any): Promise<any>;
    findByUsername(username: string): Promise<any>;
    findById(id: string): Promise<any>;
    findAll(): Promise<any[]>;
    createProfile(body: any, req: any): Promise<any>;
    updateMyProfile(body: any, req: any): Promise<any>;
    toggleStatus(id: string): Promise<any>;
    updateProfile(id: string, body: any, req: any): Promise<any>;
    deleteProfile(id: string): Promise<any>;
}
