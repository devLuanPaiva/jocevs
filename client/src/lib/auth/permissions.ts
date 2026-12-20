export type Permission =
  | 'match:record-score'
  | 'match:create'
  | 'match:edit'
  | 'match:reset-scores'
  | 'team:manage'
  | 'user:manage'
  | 'user:manage-permissions'
  | 'photo:upload'
  | 'photo:delete'
  | 'live:manage'
  | 'report:download'
  | 'backup:manage';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  permissions: string[];
}

export function hasPermission(user: AuthenticatedUser, permission: Permission): boolean {
  return user.permissions.includes(permission);
}
