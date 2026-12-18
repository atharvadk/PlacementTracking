import { format, formatDistanceToNow, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export const formatDate = (date, pattern = 'MMM d, yyyy') => {
  if (!date) return 'Not set';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isNaN(d.getTime())) return 'Invalid date';
    return format(d, pattern);
  } catch {
    return 'Invalid date';
  }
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
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isNaN(d.getTime())) return 'Invalid date';
    let result = format(d, 'MMM d, yyyy');
    if (time) result += ` at ${formatTime(time)}`;
    return result;
  } catch {
    return 'Invalid date';
  }
};

export const getRelativeTime = (date) => {
  if (!date) return '';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isNaN(d.getTime())) return '';
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return '';
  }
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
  try {
    const d = typeof driveDate === 'string' ? parseISO(driveDate) : driveDate;
    if (isNaN(d.getTime())) return false;
    return !isPast(d);
  } catch {
    return false;
  }
};

export const isDriveThisWeek = (driveDate) => {
  if (!driveDate) return false;
  try {
    const d = typeof driveDate === 'string' ? parseISO(driveDate) : driveDate;
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return d >= now && d <= weekLater;
  } catch {
    return false;
  }
};

export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};