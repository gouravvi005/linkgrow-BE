export interface WorkspaceRequestContext {
    headers?: Record<string, string | string[] | undefined>;
    user?: {
        id?: string;
        role?: string;
    };
    memberships?: Array<{
        workspaceId: string;
    }>;
}
export declare function resolveActiveWorkspaceId(request: WorkspaceRequestContext): string;
export declare const ActiveWorkspaceId: (...dataOrPipes: unknown[]) => ParameterDecorator;
