import { RoleScopeType } from '../../generated/prisma/client.js';

export function buildScopeKey(
  scopeType: RoleScopeType = RoleScopeType.GLOBAL,
  scopeId?: string | null,
): string {
  if (scopeType === RoleScopeType.GLOBAL || !scopeId) {
    return 'GLOBAL';
  }
  return `${scopeType}:${scopeId}`;
}
