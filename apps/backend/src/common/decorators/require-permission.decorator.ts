import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';

export interface PermissionMetadata {
  resource: string;
  action: string;
  scope?: 'organization' | 'workspace';
}

export const RequirePermission = (metadata: PermissionMetadata) =>
  SetMetadata(PERMISSION_KEY, metadata);
