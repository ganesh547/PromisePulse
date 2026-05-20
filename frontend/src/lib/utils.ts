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

export function formatRemainingMinutes(minutes?: number | null) {
  if (minutes === null || minutes === undefined) return '-';
  if (minutes <= 0) return 'Due now';
  return `${formatSLA(minutes)} left`;
}

export function getSLAStatusLabel(status?: string | null) {
  const labels: Record<string, string> = {
    on_track: 'On track',
    warning: 'At risk',
    breached: 'Breached',
    met: 'Met',
    missed: 'Missed',
    not_applicable: 'N/A',
  };
  return labels[status || ''] || 'N/A';
}

export function getSLAStatusColor(status?: string | null) {
  const colors: Record<string, string> = {
    on_track: 'bg-green-100 text-green-800',
    warning: 'bg-amber-100 text-amber-800',
    breached: 'bg-merlot-100 text-merlot-800',
    met: 'bg-green-100 text-green-800',
    missed: 'bg-merlot-100 text-merlot-800',
    not_applicable: 'bg-sand-100 text-navy-700',
  };
  return colors[status || ''] || 'bg-sand-100 text-navy-700';
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    Submitted: 'bg-sand-100 text-navy-800',
    Classified: 'bg-gold-100 text-gold-800',
    Assigned: 'bg-navy-100 text-navy-800',
    'In Progress': 'bg-amber-100 text-amber-800',
    Escalated: 'bg-merlot-100 text-merlot-800',
    Resolved: 'bg-green-100 text-green-800',
    Closed: 'bg-sand-200 text-navy-700',
  };
  return colors[status] || 'bg-sand-100 text-navy-800';
}

export function getSeverityColor(severity: string) {
  const colors: Record<string, string> = {
    Low: 'bg-green-100 text-green-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-orange-100 text-orange-800',
    Critical: 'bg-merlot-100 text-merlot-800',
  };
  return colors[severity] || 'bg-sand-100 text-navy-800';
}

export function getSentimentColor(sentiment: string) {
  const colors: Record<string, string> = {
    Positive: 'bg-green-100 text-green-800',
    Neutral: 'bg-sand-100 text-navy-800',
    Negative: 'bg-orange-100 text-orange-800',
    Frustrated: 'bg-merlot-100 text-merlot-700',
    Angry: 'bg-merlot-200 text-merlot-900',
    Worried: 'bg-amber-100 text-amber-800',
  };
  return colors[sentiment] || 'bg-sand-100 text-navy-800';
}
