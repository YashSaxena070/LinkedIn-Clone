export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: diffDays > 365 ? 'numeric' : undefined,
  });
}

export function formatFullDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatEpochSeconds(epochSeconds: number | null | undefined): string {
  if (!epochSeconds) return 'Unknown';
  return new Date(epochSeconds * 1000).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRemainingDuration(epochSeconds: number | null | undefined): string {
  if (!epochSeconds) return 'Unknown';
  const remainingMs = epochSeconds * 1000 - Date.now();
  if (remainingMs <= 0) return 'Expired';
  const totalMinutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  if (minutes > 0) return `${minutes}m remaining`;
  return 'Under 1m remaining';
}

export function getInitials(name?: string | null, fallbackId?: number): string {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (fallbackId !== undefined) {
    return `U${fallbackId}`;
  }
  return 'U';
}

const AVATAR_TONES = [
  'bg-[#1766DF] text-white',
  'bg-[#102B50] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#334155] text-white',
  'bg-[#296ED2] text-white',
  'bg-[#4338CA] text-white',
];

export function getAvatarTone(seed: number | string): string {
  const num = typeof seed === 'number' ? seed : seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_TONES[Math.abs(num) % AVATAR_TONES.length];
}

