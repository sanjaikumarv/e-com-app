export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatUserDisplayName(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  email: string | null | undefined,
): string {
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  if (fullName.length > 0) {
    return fullName;
  }
  return email ?? 'Account';
}

export function getBrowserDeviceInfo(): {
  deviceName: string;
  deviceId: string;
} {
  if (typeof window === 'undefined') {
    return { deviceName: 'Server', deviceId: 'ssr' };
  }
  const userAgent = window.navigator.userAgent;

  const os = userAgent.includes('Android')
    ? 'Android'
    : userAgent.includes('iPhone') || userAgent.includes('iPad')
      ? 'iOS'
      : userAgent.includes('Mac')
        ? 'macOS'
        : userAgent.includes('Win')
          ? 'Windows'
          : userAgent.includes('Linux')
            ? 'Linux'
            : 'Unknown OS';

  const browser =
    userAgent.includes('Edg/') || userAgent.includes('Edge/')
      ? 'Edge'
      : userAgent.includes('OPR/') || userAgent.includes('Opera')
        ? 'Opera'
        : userAgent.includes('Firefox/')
          ? 'Firefox'
          : userAgent.includes('Chrome/') || userAgent.includes('CriOS/')
            ? 'Chrome'
            : userAgent.includes('Safari/')
              ? 'Safari'
              : 'Browser';

  const deviceName = `${browser} on ${os}`;
  const deviceId = `${browser}-${os}-web`.toLowerCase().replace(/\s+/g, '-');

  return { deviceName, deviceId };
}
