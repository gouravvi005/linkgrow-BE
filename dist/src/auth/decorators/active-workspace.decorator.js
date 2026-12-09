"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActiveWorkspaceId = void 0;
exports.resolveActiveWorkspaceId = resolveActiveWorkspaceId;
const common_1 = require("@nestjs/common");
function resolveActiveWorkspaceId(request) {
    const rawHeader = request.headers?.['x-workspace-id'];
    const workspaceId = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    if (!workspaceId || !workspaceId.trim()) {
        throw new common_1.BadRequestException('x-workspace-id header is required for this action');
    }
    const normalizedId = workspaceId.trim();
    const userRole = String(request.user?.role || '').toUpperCase();
    if (userRole === 'SUPER_ADMIN' || userRole === 'SUPERADMIN') {
        return normalizedId;
    }
    const memberships = Array.isArray(request.memberships)
        ? request.memberships
        : [];
    const isMember = memberships.some((m) => m.workspaceId === normalizedId);
    if (!isMember) {
        throw new common_1.ForbiddenException('You are not a member of this workspace');
    }
    return normalizedId;
}
exports.ActiveWorkspaceId = (0, common_1.createParamDecorator)((_data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return resolveActiveWorkspaceId(request);
});
//# sourceMappingURL=active-workspace.decorator.js.map