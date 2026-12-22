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
  const platform =
    userAgent.includes('Mac')
      ? 'macOS Browser'
      : userAgent.includes('Win')
        ? 'Windows Browser'
        : userAgent.includes('Android')
          ? 'Android Browser'
          : userAgent.includes('iPhone') || userAgent.includes('iPad')
            ? 'iOS Browser'
            : 'Web Browser';

  return {
    deviceName: platform,
    deviceId: `${platform.toLowerCase().replace(/\s+/g, '-')}-web`,
  };
}
