'use client';

import { useState, useEffect } from 'react';
import { guestApi } from '@/lib/api';
import { formatDate, getStatusColor } from '@/lib/utils';

type CaseItem = {
  case_id: string;
  case_display_id: string;
  status: string;
  category: string;
  summary: string;
  assigned_team: string;
  created_at: string;
  resolved_at: string | null;
  sla_minutes: number;
};

type Props = {
  checkinId: string;
  guestName: string;
  onBack: () => void;
};

const TIMELINE_STEPS = ['Submitted', 'Classified', 'Assigned', 'In Progress', 'Resolved'];

function getStepStatus(caseTimeline: any[], stepName: string, caseStatus: string) {
  const entry = caseTimeline.find((t: any) =>
    t.status === stepName || t.status.startsWith(stepName)
  );
  if (entry) return 'completed';

  const currentIdx = TIMELINE_STEPS.indexOf(caseStatus);
  const stepIdx = TIMELINE_STEPS.indexOf(stepName);
  if (stepIdx <= currentIdx) return 'completed';
  if (stepIdx === currentIdx + 1) return 'current';
  return 'pending';
}

export default function MyRequests({ checkinId, guestName, onBack }: Props) {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCase, setExpandedCase] = useState<string | null>(null);
  const [caseDetails, setCaseDetails] = useState<Record<string, any>>({});
  const [showFeedback, setShowFeedback] = useState<string | null>(null);
  const [tab, setTab] = useState<'active' | 'resolved'>('active');

  useEffect(() => {
    loadCases();
  }, [checkinId]);

  async function loadCases() {
    try {
      const data = await guestApi.getActiveCases(checkinId);
      setCases(data);
      // Auto-load details for all active cases
      const active = data.filter((c: CaseItem) => c.status !== 'Resolved' && c.status !== 'Closed');
      for (const c of active) {
        loadCaseDetail(c.case_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadCaseDetail(caseId: string) {
    try {
      const data = await guestApi.getCaseDetail(caseId);
      setCaseDetails(prev => ({ ...prev, [caseId]: data }));
      setExpandedCase(caseId);
    } catch (err) {
      console.error(err);
    }
  }

  async function submitFeedback(caseId: string, reaction: string) {
    try {
      await guestApi.submitClosureFeedback(caseId, reaction);
      setShowFeedback(null);
      loadCases();
    } catch (err: any) {
      alert(err.message);
    }
  }

  function toggleCase(caseId: string) {
    if (expandedCase === caseId) {
      setExpandedCase(null);
    } else {
      if (!caseDetails[caseId]) {
        loadCaseDetail(caseId);
      } else {
        setExpandedCase(caseId);
      }
    }
  }

  const activeCases = cases.filter(c => c.status !== 'Resolved' && c.status !== 'Closed');
  const resolvedCases = cases.filter(c => c.status === 'Resolved');

  function formatETA(slaMinutes: number) {
    const eta = new Date(Date.now() + slaMinutes * 60000);
    return eta.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function formatSLARemaining(slaMinutes: number) {
    if (slaMinutes < 60) return `${slaMinutes}m left`;
    const h = Math.floor(slaMinutes / 60);
    const m = slaMinutes % 60;
    return m > 0 ? `${h}h ${m}m left` : `${h}h left`;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="p-1">
            <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">My Requests</h1>
        </div>

        {/* Tabs */}
        <div className="max-w-lg mx-auto px-4">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setTab('active')}
              className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                tab === 'active'
                  ? 'border-navy-800 text-navy-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Active ({activeCases.length})
            </button>
            <button
              onClick={() => setTab('resolved')}
              className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                tab === 'resolved'
                  ? 'border-navy-800 text-navy-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Resolved ({resolvedCases.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-3 border-navy-700 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <div className="space-y-4">
            {(tab === 'active' ? activeCases : resolvedCases).map((c) => {
              const detail = caseDetails[c.case_id];
              const showTimeline = tab === 'active' && detail;

              return (
                <div
                  key={c.case_id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"
                >
                  {/* Case Header */}
                  <div
                    className={`p-4 ${tab === 'resolved' ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                    onClick={() => { if (tab === 'resolved') toggleCase(c.case_id); }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-gray-900 text-sm">
                        Case #{c.case_display_id}
                      </p>
                      <span className={`status-badge ${getStatusColor(c.status)}`}>
                        {c.status}
                      </span>
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed">
                      {detail?.message_text || c.summary || c.category}
                    </p>

                    {/* Team & SLA row */}
                    {tab === 'active' && (
                      <div className="flex items-end mt-3 pt-3 border-t border-gray-100">
                        <div className="flex-1">
                          <p className="text-xs text-gray-500">Team</p>
                          <p className="text-sm font-medium text-gray-900">{c.assigned_team}</p>
                        </div>
                        {c.sla_minutes > 0 && (
                          <>
                            <div className="w-px h-10 bg-gray-200 mx-4" />
                            <div className="flex-1 text-right">
                              <p className="text-xs text-gray-500">ETA / SLA</p>
                              <p className="text-sm font-medium text-gray-900">
                                Today, {formatETA(c.sla_minutes)}
                              </p>
                              <p className="text-xs text-gray-500">
                                ({formatSLARemaining(c.sla_minutes)})
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Resolved info */}
                    {tab === 'resolved' && c.resolved_at && (
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-gray-500">
                          Resolved on {formatDate(c.resolved_at)}
                        </p>
                        <svg className={`w-4 h-4 text-gray-400 transition-transform ${expandedCase === c.case_id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Timeline - always visible for active cases, click to expand for resolved */}
                  {(showTimeline || (tab === 'resolved' && expandedCase === c.case_id && detail)) && (
                    <div className="px-4 pb-4">
                      <div className="border-t border-gray-100 pt-4">
                        {/* Timeline */}
                        <div className="space-y-0">
                          {detail.timeline && detail.timeline.map((entry: any, idx: number) => {
                            const isLast = idx === detail.timeline.length - 1;
                            const caseIsResolved = detail.status === 'Resolved' || detail.status === 'Closed';
                            const isCurrentStep = isLast && !caseIsResolved;

                            return (
                              <div key={idx} className="flex items-start gap-3">
                                {/* Icon + Line */}
                                <div className="flex flex-col items-center">
                                  {isCurrentStep ? (
                                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                      <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                                    </div>
                                  ) : (
                                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                      <svg className="w-3.5 h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                      </svg>
                                    </div>
                                  )}
                                  {!isLast && (
                                    <div className="w-0.5 h-6 bg-gray-200 my-0.5" />
                                  )}
                                  {isLast && !caseIsResolved && (
                                    <div className="w-0.5 h-6 bg-gray-200 my-0.5" />
                                  )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 flex justify-between items-start pb-2">
                                  <p className={`text-sm font-medium ${isCurrentStep ? 'text-blue-700' : 'text-gray-900'}`}>
                                    {entry.status}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {formatDate(entry.updated_at)}
                                  </p>
                                </div>
                              </div>
                            );
                          })}

                          {/* Pending "Resolved" step if not yet resolved */}
                          {detail.status !== 'Resolved' && detail.status !== 'Closed' && (
                            <div className="flex items-start gap-3">
                              <div className="flex flex-col items-center">
                                <div className="w-6 h-6 border-2 border-gray-300 rounded-full flex-shrink-0" />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-400">Resolved</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Closure Feedback for resolved cases */}
                  {c.status === 'Resolved' && showFeedback !== c.case_id && (
                    <div className="px-4 pb-4">
                      <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                        <p className="text-sm text-green-800 font-medium mb-2">
                          How was your experience?
                        </p>
                        <button
                          onClick={(e) => { e.stopPropagation(); setShowFeedback(c.case_id); }}
                          className="text-sm font-medium text-green-700 underline"
                        >
                          Provide Feedback
                        </button>
                      </div>
                    </div>
                  )}

                  {showFeedback === c.case_id && (
                    <div className="px-4 pb-4">
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm font-medium text-gray-900 mb-1">How was your experience?</p>
                        <p className="text-xs text-gray-500 mb-4">Your feedback helps us serve you better.</p>
                        <div className="flex justify-center gap-6">
                          {[
                            { emoji: '😊', label: 'Satisfied', value: 'satisfied' },
                            { emoji: '😐', label: 'Neutral', value: 'neutral' },
                            { emoji: '😞', label: 'Not Satisfied', value: 'not_satisfied' },
                          ].map((option) => (
                            <button
                              key={option.value}
                              onClick={() => submitFeedback(c.case_id, option.value)}
                              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white transition-colors"
                            >
                              <span className="text-3xl">{option.emoji}</span>
                              <span className="text-xs text-gray-600">{option.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {(tab === 'active' ? activeCases : resolvedCases).length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-gray-500 font-medium">No {tab} requests</p>
                <p className="text-gray-400 text-sm mt-1">
                  {tab === 'active' ? 'All your requests have been resolved' : 'No resolved requests yet'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
