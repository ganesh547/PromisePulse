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

export default function MyRequests({ checkinId, guestName, onBack }: Props) {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [caseDetail, setCaseDetail] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [tab, setTab] = useState<'active' | 'resolved'>('active');

  useEffect(() => {
    loadCases();
  }, [checkinId]);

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
    try {
      const data = await guestApi.getCaseDetail(caseId);
      setCaseDetail(data);
      setSelectedCase(caseId);
    } catch (err) {
      console.error(err);
    }
  }

  async function submitFeedback(reaction: string) {
    if (!selectedCase) return;
    try {
      await guestApi.submitClosureFeedback(selectedCase, reaction);
      setShowFeedback(false);
      setSelectedCase(null);
      setCaseDetail(null);
      loadCases();
    } catch (err: any) {
      alert(err.message);
    }
  }

  const activeCases = cases.filter(c => c.status !== 'Resolved' && c.status !== 'Closed');
  const resolvedCases = cases.filter(c => c.status === 'Resolved');

  if (selectedCase && caseDetail) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-navy-900 to-navy-800 p-4">
        <div className="max-w-lg mx-auto">
          <button onClick={() => { setSelectedCase(null); setCaseDetail(null); }} className="flex items-center gap-2 text-white mb-6">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="font-mono text-sm text-gray-500">Case #{caseDetail.case_display_id}</p>
                <h3 className="text-lg font-semibold text-gray-900 mt-1">{caseDetail.summary || 'Case Details'}</h3>
              </div>
              <span className={`status-badge ${getStatusColor(caseDetail.status)}`}>{caseDetail.status}</span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="text-sm text-gray-500 mb-1">Original Message</p>
              <p className="text-gray-800">{caseDetail.message_text}</p>
            </div>

            {caseDetail.assigned_team && (
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Assigned Team</span>
                <span className="font-medium">{caseDetail.assigned_team}</span>
              </div>
            )}

            {/* Timeline */}
            {caseDetail.timeline && caseDetail.timeline.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-900 mb-3">Progress Timeline</h4>
                <div className="space-y-3">
                  {caseDetail.timeline.map((entry: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-3 h-3 mt-1.5 rounded-full bg-navy-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{entry.status}</p>
                        <p className="text-xs text-gray-500">{formatDate(entry.updated_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closure Feedback */}
            {caseDetail.status === 'Resolved' && !showFeedback && (
              <div className="mt-6 p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-800 font-medium mb-3">
                  This issue has been resolved. How was your experience?
                </p>
                <button onClick={() => setShowFeedback(true)} className="btn-primary text-sm py-2">
                  Provide Feedback
                </button>
              </div>
            )}

            {showFeedback && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <p className="text-sm font-medium text-gray-900 mb-4">How was your experience?</p>
                <p className="text-xs text-gray-500 mb-4">Your feedback helps us serve you better.</p>
                <div className="flex justify-center gap-6">
                  {[
                    { emoji: '😊', label: 'Satisfied', value: 'satisfied' },
                    { emoji: '😐', label: 'Neutral', value: 'neutral' },
                    { emoji: '😞', label: 'Not Satisfied', value: 'not_satisfied' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => submitFeedback(option.value)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white transition-colors"
                    >
                      <span className="text-4xl">{option.emoji}</span>
                      <span className="text-xs text-gray-600">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-900 to-navy-800 p-4">
      <div className="max-w-lg mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-white mb-6">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>

        <h2 className="text-2xl font-display font-semibold text-white mb-6">My Requests</h2>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('active')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === 'active' ? 'bg-white text-navy-900' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Active ({activeCases.length})
          </button>
          <button
            onClick={() => setTab('resolved')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === 'resolved' ? 'bg-white text-navy-900' : 'bg-white/10 text-white hover:bg-white/20'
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
                className="w-full bg-white rounded-xl p-4 text-left hover:shadow-lg transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="font-mono text-xs text-gray-500">Case #{c.case_display_id}</p>
                  <span className={`status-badge ${getStatusColor(c.status)}`}>{c.status}</span>
                </div>
                <p className="text-gray-900 font-medium text-sm">{c.summary || c.category}</p>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-gray-500">
                    {c.assigned_team && <span>Team: {c.assigned_team}</span>}
                  </p>
                  <p className="text-xs text-gray-400">{formatDate(c.created_at)}</p>
                </div>
                {c.status === 'Resolved' && (
                  <div className="mt-3 p-2 bg-green-50 rounded-lg text-xs text-green-700 font-medium text-center">
                    Resolved — Tap to provide feedback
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
