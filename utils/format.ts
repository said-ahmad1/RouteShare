const sameDay = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (value: number) => value.toString().padStart(2, '0');

const formatTime = (date: Date) => {
  const hours = date.getHours();
  const displayHours = hours % 12 || 12;
  const meridiem = hours >= 12 ? 'PM' : 'AM';

  return `${displayHours}:${pad(date.getMinutes())} ${meridiem}`;
};

const formatMonthDay = (date: Date) => `${monthNames[date.getMonth()]} ${date.getDate()}`;

export const formatRideDateTime = (value: string | Date) => {
  const date = new Date(value);
  return `${formatMonthDay(date)}, ${formatTime(date)}`;
};

export const formatSearchDate = (value: Date | null | undefined) =>
  value ? `${formatMonthDay(value)}, ${value.getFullYear()}` : 'Pick a date';

export const formatMessageTime = (value: string | Date) => formatTime(new Date(value));

export const formatRelativeTime = (value: string | Date) => {
  const date = new Date(value);
  const seconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));

  if (seconds < 45) {
    return 'Just now';
  }

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.round(hours / 24);
  if (days < 7) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }

  const weeks = Math.round(days / 7);
  if (weeks < 5) {
    return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
  }

  const months = Math.round(days / 30);
  if (months < 12) {
    return `${months} month${months === 1 ? '' : 's'} ago`;
  }

  const years = Math.round(days / 365);
  return `${years} year${years === 1 ? '' : 's'} ago`;
};

export const formatPrice = (price?: number | null) =>
  typeof price === 'number' ? `PKR ${Math.round(price).toLocaleString('en-US')}` : 'Discuss in chat';

export const formatDistance = (meters?: number | null) => {
  if (!meters) {
    return 'Distance unavailable';
  }

  const kilometers = meters / 1000;
  return `${kilometers >= 10 ? Math.round(kilometers) : kilometers.toFixed(1)} km`;
};

export const formatEta = (seconds?: number | null) => {
  if (!seconds) {
    return 'ETA unavailable';
  }

  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
};

export const isSameCalendarDay = (first: string | Date, second: string | Date) =>
  sameDay(new Date(first), new Date(second));

export const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
