import { format, formatDistanceToNow, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export const formatDate = (date, pattern = 'MMM d, yyyy') => {
  if (!date) return 'Not set';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern);
};

export const formatTime = (time) => {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

export const formatDateTime = (date, time) => {
  if (!date) return 'Not scheduled';
  const d = typeof date === 'string' ? parseISO(date) : date;
  let result = format(d, 'MMM d, yyyy');
  if (time) result += ` at ${formatTime(time)}`;
  return result;
};

export const getRelativeTime = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
};

export const getStatusBadge = (status) => {
  const badges = {
    active: 'badge-active',
    rejected: 'badge-rejected',
    selected: 'badge-selected',
    pending: 'badge-pending',
    cleared: 'badge-cleared',
    failed: 'badge-failed',
  };
  return badges[status] || 'badge';
};

export const getStatusLabel = (status) => {
  const labels = {
    active: 'Active',
    rejected: 'Rejected',
    selected: 'Selected',
    pending: 'Pending',
    cleared: 'Cleared',
    failed: 'Failed',
    oncampus: 'On Campus',
    offcampus: 'Off Campus',
    test: 'Test',
    technical: 'Technical',
    hr: 'HR',
    gd: 'Group Discussion',
    custom: 'Custom',
  };
  return labels[status] || status;
};

export const isDriveUpcoming = (driveDate) => {
  if (!driveDate) return false;
  const d = typeof driveDate === 'string' ? parseISO(driveDate) : driveDate;
  return !isPast(d);
};

export const isDriveThisWeek = (driveDate) => {
  if (!driveDate) return false;
  const d = typeof driveDate === 'string' ? parseISO(driveDate) : driveDate;
  const now = new Date();
  const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return d >= now && d <= weekLater;
};

export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};