import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatSLA(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    Submitted: 'bg-blue-100 text-blue-800',
    Classified: 'bg-purple-100 text-purple-800',
    Assigned: 'bg-indigo-100 text-indigo-800',
    'In Progress': 'bg-blue-100 text-blue-800',
    Escalated: 'bg-red-100 text-red-800',
    Resolved: 'bg-green-100 text-green-800',
    Closed: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getSeverityColor(severity: string) {
  const colors: Record<string, string> = {
    Low: 'bg-green-100 text-green-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-orange-100 text-orange-800',
    Critical: 'bg-red-100 text-red-800',
  };
  return colors[severity] || 'bg-gray-100 text-gray-800';
}

export function getSentimentColor(sentiment: string) {
  const colors: Record<string, string> = {
    Positive: 'bg-green-100 text-green-800',
    Neutral: 'bg-gray-100 text-gray-800',
    Negative: 'bg-orange-100 text-orange-800',
    Frustrated: 'bg-red-100 text-red-700',
    Angry: 'bg-red-200 text-red-900',
    Worried: 'bg-amber-100 text-amber-800',
  };
  return colors[sentiment] || 'bg-gray-100 text-gray-800';
}

export function formatRemainingMinutes(minutes: number | null) {
  if (!minutes || minutes <= 0) return 'Overdue';
  if (minutes < 60) return `${minutes}m remaining`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m remaining` : `${hours}h remaining`;
}

export function getSLAStatusColor(status: string | number | null) {
  if (typeof status === 'number') {
    if (status <= 0) return 'bg-red-100 text-red-700';
    if (status <= 15) return 'bg-orange-100 text-orange-700';
    if (status <= 30) return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  }
  const colors: Record<string, string> = {
    met: 'bg-green-100 text-green-700',
    on_track: 'bg-green-100 text-green-700',
    at_risk: 'bg-orange-100 text-orange-700',
    missed: 'bg-red-100 text-red-700',
    breached: 'bg-red-100 text-red-700',
  };
  return colors[status as string] || 'bg-gray-100 text-gray-700';
}

export function getSLAStatusLabel(status: string | number | null) {
  if (typeof status === 'number') {
    if (status <= 0) return 'SLA Breached';
    if (status <= 15) return 'At Risk';
    if (status <= 30) return 'Warning';
    return 'On Track';
  }
  const labels: Record<string, string> = {
    met: 'Met',
    on_track: 'On Track',
    at_risk: 'At Risk',
    missed: 'Missed',
    breached: 'Breached',
  };
  return labels[status as string] || String(status || 'Unknown');
}
