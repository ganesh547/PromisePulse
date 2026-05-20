'use client';

import { useState, useEffect } from 'react';
import { guestApi } from '@/lib/api';
import {
  formatDate,
  formatRemainingMinutes,
  getSLAStatusColor,
  getSLAStatusLabel,
  getStatusColor,
} from '@/lib/utils';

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
  sla_due_at: string | null;
  sla_remaining_minutes: number | null;
  sla_status: string | null;
  sla_progress_percent: number;
  feedback_pending: boolean;
  closure_feedback: { reaction_type: string; comment?: string; submitted_at: string } | null;
};

type Props = {
  checkinId: string;
  guestName: string;
  onBack: () => void;
};

export default function MyRequests({ checkinId, guestName, onBack }: Props) {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [caseDetail, setCaseDetail] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [tab, setTab] = useState<'active' | 'resolved'>('active');

  useEffect(() => {
    loadCases();
    const interval = window.setInterval(loadCases, 15000);
    return () => window.clearInterval(interval);
  }, [checkinId]);

  useEffect(() => {
    if (!selectedCase) return;
    const interval = window.setInterval(() => refreshCase(selectedCase), 15000);
    return () => window.clearInterval(interval);
  }, [selectedCase]);

  async function loadCases() {
    try {
      const data = await guestApi.getActiveCases(checkinId);
      setCases(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function openCase(caseId: string) {
    await refreshCase(caseId);
    setSelectedCase(caseId);
  }

  async function refreshCase(caseId: string) {
    try {
      const data = await guestApi.getCaseDetail(caseId);
      setCaseDetail(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function submitFeedback(reaction: string) {
    if (!selectedCase) return;
    try {
      await guestApi.submitClosureFeedback(selectedCase, reaction, feedbackComment.trim() || undefined);
      setShowFeedback(false);
      setFeedbackComment('');
      setSelectedCase(null);
      setCaseDetail(null);
      loadCases();
    } catch (err: any) {
      alert(err.message);
    }
  }

  const activeCases = cases.filter(c => c.status !== 'Resolved' && c.status !== 'Closed');
  const resolvedCases = cases.filter(c => c.status === 'Resolved' || c.status === 'Closed');
  const progressSteps = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];
  const progressIndex = caseDetail?.status === 'Closed'
    ? progressSteps.length - 1
    : caseDetail?.status === 'Escalated'
      ? 2
      : Math.max(progressSteps.indexOf(caseDetail?.status), 0);

  if (selectedCase && caseDetail) {
    return (
      <div className="luxury-shell p-4 py-6 sm:p-6">
        <div className="max-w-lg mx-auto">
          <button onClick={() => { setSelectedCase(null); setCaseDetail(null); }} className="flex items-center gap-2 text-white mb-6 hover:text-gold-200 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back
          </button>

          <div className="bg-white rounded-[1.5rem] sm:rounded-[1.75rem] shadow-[0_24px_80px_rgba(15,13,12,0.22)] p-5 sm:p-6 border border-gold-100">
            <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-sm text-navy-500">Case #{caseDetail.case_display_id}</p>
                <h3 className="text-lg font-semibold text-navy-950 mt-1">{caseDetail.summary || 'Case Details'}</h3>
              </div>
              <span className={`w-fit ${getStatusColor(caseDetail.status)} status-badge`}>{caseDetail.status}</span>
            </div>

            <div className="bg-sand-50 rounded-2xl p-4 mb-4">
              <p className="text-sm text-navy-500 mb-1">Original Message</p>
              <p className="text-navy-800">{caseDetail.message_text}</p>
            </div>

            <div className="bg-navy-950 text-white rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-gold-300">Live Progress</p>
                  <p className="text-sm text-sand-200 mt-1">Updates refresh automatically.</p>
                </div>
                <span className={`status-badge ${getSLAStatusColor(caseDetail.sla_status)}`}>
                  {getSLAStatusLabel(caseDetail.sla_status)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {progressSteps.map((step, idx) => (
                  <div key={step} className="text-center">
                    <div className={`mx-auto mb-2 h-2 rounded-full ${idx <= progressIndex ? 'bg-gold-400' : 'bg-white/20'}`} />
                    <p className={`text-[10px] ${idx <= progressIndex ? 'text-white' : 'text-sand-300'}`}>{step}</p>
                  </div>
                ))}
              </div>
              {caseDetail.sla_minutes > 0 && (
                <p className="mt-4 text-xs text-sand-200">
                  SLA target: {formatRemainingMinutes(caseDetail.sla_remaining_minutes)}
                </p>
              )}
            </div>

            {caseDetail.assigned_team && (
              <div className="flex flex-col gap-1 py-3 border-b border-sand-100 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-navy-500 text-sm">Assigned Team</span>
                <span className="font-medium">{caseDetail.assigned_team}</span>
              </div>
            )}

            {/* Timeline */}
            {caseDetail.timeline && caseDetail.timeline.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-navy-950 mb-3">Progress Timeline</h4>
                <div className="space-y-3">
                  {caseDetail.timeline.map((entry: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-3 h-3 mt-1.5 rounded-full bg-gold-500 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-navy-900">{entry.status}</p>
                        <p className="text-xs text-navy-500">{formatDate(entry.updated_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closure Feedback */}
            {caseDetail.status === 'Resolved' && !showFeedback && (
              <div className="mt-6 p-4 bg-gold-50 rounded-2xl">
                <p className="text-sm text-navy-800 font-medium mb-3">
                  This issue has been resolved. How was your experience?
                </p>
                <button onClick={() => setShowFeedback(true)} className="btn-primary text-sm py-2">
                  Provide Feedback
                </button>
              </div>
            )}

            {showFeedback && (
              <div className="mt-6 p-4 bg-sand-50 rounded-2xl">
                <p className="text-sm font-medium text-navy-950 mb-4">How was your experience?</p>
                <p className="text-xs text-navy-500 mb-4">Your feedback helps us serve you better.</p>
                <textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional note for the team"
                  className="mb-4 h-20 w-full resize-none rounded-xl border border-sand-300 bg-white p-3 text-sm text-navy-900 outline-none focus:border-gold-400 focus:ring-4 focus:ring-gold-100"
                />
                <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
                  {[
                    { emoji: '😊', label: 'Satisfied', value: 'satisfied' },
                    { emoji: '😐', label: 'Neutral', value: 'neutral' },
                    { emoji: '😞', label: 'Not Satisfied', value: 'not_satisfied' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => submitFeedback(option.value)}
                      className="flex min-w-24 flex-col items-center gap-2 p-3 rounded-xl hover:bg-white transition-colors"
                    >
                      <span className="text-4xl">{option.emoji}</span>
                      <span className="text-xs text-navy-600">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {caseDetail.status === 'Closed' && caseDetail.closure_feedback && (
              <div className="mt-6 p-4 bg-green-50 rounded-2xl">
                <p className="text-sm font-medium text-green-800">Feedback received</p>
                <p className="text-xs text-green-700 mt-1">
                  Thank you for confirming this request can be closed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="luxury-shell p-4 py-6 sm:p-6">
      <div className="max-w-lg mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-white mb-6 hover:text-gold-200 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>

        <p className="eyebrow text-gold-300">Guest Service</p>
        <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white mb-1">My Requests</h2>
        <p className="text-sand-200 text-sm mb-6">{guestName}, track your active and resolved requests here.</p>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6">
          <button
            onClick={() => setTab('active')}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === 'active' ? 'bg-white text-navy-950' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Active ({activeCases.length})
          </button>
          <button
            onClick={() => setTab('resolved')}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === 'resolved' ? 'bg-white text-navy-950' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Resolved ({resolvedCases.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-3 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <div className="space-y-4">
            {(tab === 'active' ? activeCases : resolvedCases).map((c) => (
              <button
                key={c.case_id}
                onClick={() => openCase(c.case_id)}
                className="w-full bg-white rounded-[1.25rem] p-4 text-left hover:shadow-xl transition-all border border-gold-100"
              >
                <div className="flex flex-col gap-2 mb-2 sm:flex-row sm:items-start sm:justify-between">
                  <p className="font-mono text-xs text-navy-500">Case #{c.case_display_id}</p>
                  <span className={`w-fit ${getStatusColor(c.status)} status-badge`}>{c.status}</span>
                </div>
                <p className="text-navy-950 font-medium text-sm">{c.summary || c.category}</p>
                <div className="flex flex-col gap-1 mt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-navy-500">
                    {c.assigned_team && <span>Team: {c.assigned_team}</span>}
                  </p>
                  <p className="text-xs text-navy-400">{formatDate(c.created_at)}</p>
                </div>
                {c.sla_minutes > 0 && c.status !== 'Closed' && (
                  <div className="mt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-sand-100">
                      <div
                        className={`h-full rounded-full ${c.sla_status === 'breached' ? 'bg-merlot-500' : c.sla_status === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${Math.min(c.sla_progress_percent, 100)}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className={`status-badge ${getSLAStatusColor(c.sla_status)}`}>
                        {getSLAStatusLabel(c.sla_status)}
                      </span>
                      <span className="text-xs text-navy-500">{formatRemainingMinutes(c.sla_remaining_minutes)}</span>
                    </div>
                  </div>
                )}
                {c.feedback_pending && (
                  <div className="mt-3 p-2 bg-gold-50 rounded-lg text-xs text-gold-700 font-medium text-center">
                    Resolved - Tap to provide feedback
                  </div>
                )}
                {c.status === 'Closed' && (
                  <div className="mt-3 p-2 bg-green-50 rounded-lg text-xs text-green-700 font-medium text-center">
                    Closed with guest feedback
                  </div>
                )}
              </button>
            ))}
            {(tab === 'active' ? activeCases : resolvedCases).length === 0 && (
              <div className="text-center py-12">
                <p className="text-navy-300">No {tab} requests</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
