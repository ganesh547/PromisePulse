'use client';

import { formatSLA } from '@/lib/utils';

type Props = {
  result: {
    case_display_id: string | null;
    message_type: string;
    category: string;
    sentiment: string;
    severity: string;
    summary: string;
    assigned_team: string;
    sla_minutes: number;
    sla_due_at: string | null;
    sla_status: string | null;
    requires_escalation: boolean;
    tasks: { title: string; assigned_team: string; priority: string }[];
  };
  guestName?: string;
  onBack: () => void;
  onViewRequests: () => void;
};

function getTypeBadgeColor(type: string) {
  const map: Record<string, string> = {
    Request: 'bg-blue-100 text-blue-700',
    Complaint: 'bg-orange-100 text-orange-700',
    Concern: 'bg-purple-100 text-purple-700',
    Feedback: 'bg-green-100 text-green-700',
  };
  return map[type] || 'bg-gray-100 text-gray-700';
}

function getCategoryBadgeColor() {
  return 'bg-blue-100 text-blue-700';
}

function getSentimentBadgeColor(sentiment: string) {
  const map: Record<string, string> = {
    Positive: 'bg-green-100 text-green-700',
    Neutral: 'bg-gray-100 text-gray-700',
    Negative: 'bg-red-100 text-red-700',
    Frustrated: 'bg-orange-100 text-orange-700',
    Angry: 'bg-red-200 text-red-800',
    Worried: 'bg-amber-100 text-amber-700',
  };
  return map[sentiment] || 'bg-gray-100 text-gray-700';
}

function getSeverityBadgeColor(severity: string) {
  const map: Record<string, string> = {
    Low: 'bg-green-100 text-green-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    High: 'bg-red-100 text-red-700',
    Critical: 'bg-red-200 text-red-800',
  };
  return map[severity] || 'bg-gray-100 text-gray-700';
}

export default function GuestAcknowledgement({ result, guestName, onBack, onViewRequests }: Props) {
  const firstName = guestName?.split(' ')[0] || 'Guest';

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col">
      {/* Header */}
      <div className="bg-white/95 border-b border-sand-200 px-4 py-5 shadow-sm">
        <div className="max-w-lg mx-auto flex items-start gap-3">
          <div className="w-10 h-10 bg-gold-100 rounded-full flex shrink-0 items-center justify-center">
            <svg className="w-5 h-5 text-gold-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="eyebrow">Request Received</p>
            <h1 className="text-lg font-semibold text-navy-950">We understand your message</h1>
            <p className="text-sm text-navy-500">Here&apos;s how our AI interpreted it.</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-6">
        <div className="max-w-lg mx-auto">
          {/* Classification Card */}
          <div className="bg-white rounded-[1.5rem] shadow-[0_18px_60px_rgba(47,41,38,0.08)] border border-sand-200 overflow-hidden mb-4">
            {/* Type */}
            <div className="flex flex-col gap-3 px-5 py-4 border-b border-sand-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-medium text-navy-700">Type</span>
              </div>
              <span className={`w-fit px-3 py-1 rounded-full text-sm font-medium ${getTypeBadgeColor(result.message_type)}`}>
                {result.message_type}
              </span>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-3 px-5 py-4 border-b border-sand-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <span className="font-medium text-navy-700">Category</span>
              </div>
              <span className={`w-fit px-3 py-1 rounded-full text-sm font-medium ${getCategoryBadgeColor()}`}>
                {result.category}
              </span>
            </div>

            {/* Sentiment */}
            <div className="flex flex-col gap-3 px-5 py-4 border-b border-sand-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="font-medium text-navy-700">Sentiment</span>
              </div>
              <span className={`w-fit px-3 py-1 rounded-full text-sm font-medium ${getSentimentBadgeColor(result.sentiment)}`}>
                {result.sentiment}
              </span>
            </div>

            {/* Severity */}
            <div className="flex flex-col gap-3 px-5 py-4 border-b border-sand-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <span className="font-medium text-navy-700">Severity</span>
              </div>
              <span className={`w-fit px-3 py-1 rounded-full text-sm font-medium ${getSeverityBadgeColor(result.severity)}`}>
                {result.severity}
              </span>
            </div>

            {/* Summary */}
            <div className="px-5 py-4 border-b border-sand-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                </div>
                <span className="font-medium text-navy-700">Summary</span>
              </div>
              <p className="text-navy-600 text-sm leading-relaxed sm:ml-11">
                {result.summary}
              </p>
            </div>

            {/* Tasks Created */}
            {result.tasks && result.tasks.length > 0 && (
              <div className="px-5 py-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-sand-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <span className="font-medium text-navy-700">Tasks Created</span>
                </div>
                <div className="space-y-2 sm:ml-11">
                  {result.tasks.map((task, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm text-gray-700">{task.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Success Message */}
          <div className="bg-gold-50 border border-gold-200 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gold-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-gold-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm text-navy-800 font-medium">
                Thank you, {firstName}! Your {result.message_type.toLowerCase()} has been received and the team has been notified.
              </p>
            </div>
            {result.sla_minutes > 0 && (
              <p className="mt-3 text-xs text-navy-600">
                Target response window: {formatSLA(result.sla_minutes)}
                {result.requires_escalation ? ' with manager visibility.' : '.'}
              </p>
            )}
          </div>

          {result.requires_escalation && (
            <div className="bg-merlot-50 border border-merlot-100 rounded-2xl p-4 mb-6">
              <p className="text-sm font-semibold text-merlot-800">Manager notified</p>
              <p className="text-xs text-merlot-700 mt-1">
                We detected urgency in your message, so this has been escalated for priority handling.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            <button onClick={onViewRequests} className="w-full btn-primary">
              Track My Requests
            </button>
            <button
              onClick={onBack}
              className="w-full px-6 py-3 border border-sand-300 text-navy-700 rounded-full font-semibold hover:bg-sand-100 transition-all"
            >
              Submit Another Message
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
