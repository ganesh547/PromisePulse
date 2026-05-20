'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { managementApi } from '@/lib/api';
import {
  formatDate,
  formatRemainingMinutes,
  getSLAStatusColor,
  getSLAStatusLabel,
  getStatusColor,
  getSeverityColor,
  getSentimentColor,
} from '@/lib/utils';

export default function CaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.caseId as string;
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    loadCase();
  }, [caseId]);

  async function loadCase() {
    try {
      const data = await managementApi.getCaseDetail(caseId);
      setCaseData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: string) {
    setActionLoading(action);
    try {
      switch (action) {
        case 'assign':
          await managementApi.assignTeam(caseId, caseData.assigned_team || 'Engineering');
          break;
        case 'in_progress':
          await managementApi.updateStatus(caseId, 'In Progress', 'Team is working on it');
          break;
        case 'escalate':
          await managementApi.escalate(caseId, 'Requires immediate attention');
          break;
        case 'resolve':
          await managementApi.resolve(caseId, 'Issue has been resolved');
          break;
      }
      await loadCase();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <p className="text-navy-600">Case not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Back */}
        <button onClick={() => router.push('/management')} className="flex items-center gap-2 text-navy-600 hover:text-navy-950 mb-6">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Cases
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8 bg-navy-950 text-white rounded-[1.5rem] sm:rounded-[1.75rem] p-5 sm:p-6 shadow-[0_24px_80px_rgba(15,13,12,0.18)]">
          <div className="min-w-0">
            <p className="eyebrow text-gold-300">Service Case</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <h1 className="break-words text-2xl sm:text-3xl font-display font-semibold">Case #{caseData.case_display_id}</h1>
              <span className={`status-badge ${getStatusColor(caseData.status)}`}>{caseData.status}</span>
            </div>
            <p className="text-sand-200 text-sm mt-1">Created: {formatDate(caseData.created_at)}</p>
          </div>
        </div>

        {(caseData.sla_status === 'warning' || caseData.sla_status === 'breached' || caseData.requires_escalation) && (
          <div className="mb-6 grid gap-3 md:grid-cols-2">
            {(caseData.sla_status === 'warning' || caseData.sla_status === 'breached') && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900">SLA alert</p>
                <p className="mt-1 text-xs text-amber-800">
                  This case is {getSLAStatusLabel(caseData.sla_status).toLowerCase()} with {formatRemainingMinutes(caseData.sla_remaining_minutes)}.
                </p>
              </div>
            )}
            {caseData.requires_escalation && (
              <div className="rounded-2xl border border-merlot-100 bg-merlot-50 p-4">
                <p className="text-sm font-semibold text-merlot-900">Auto-escalation signal</p>
                <p className="mt-1 text-xs text-merlot-800">
                  {caseData.escalation_reason || 'Manager review is recommended for this case.'}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Original Message */}
            <div className="card">
              <h3 className="font-semibold text-navy-950 mb-3">Original Message</h3>
              <div className="bg-sand-50 rounded-2xl p-4">
                <p className="text-navy-800">{caseData.message_text}</p>
              </div>
            </div>

            {/* AI Summary */}
            <div className="card">
              <h3 className="font-semibold text-navy-950 mb-3">AI Summary</h3>
              <p className="text-navy-700">{caseData.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-xs text-navy-500">Type</p>
                  <p className="font-medium">{caseData.message_type}</p>
                </div>
                <div>
                  <p className="text-xs text-navy-500">Category</p>
                  <p className="font-medium">{caseData.category}</p>
                </div>
                <div>
                  <p className="text-xs text-navy-500">Sentiment</p>
                  <span className={`status-badge ${getSentimentColor(caseData.sentiment)}`}>{caseData.sentiment}</span>
                </div>
                <div>
                  <p className="text-xs text-navy-500">Severity</p>
                  <span className={`status-badge ${getSeverityColor(caseData.severity)}`}>{caseData.severity}</span>
                </div>
              </div>

              {caseData.recommended_action && (
                <div className="mt-4 p-4 bg-gold-50 rounded-2xl">
                  <p className="text-xs text-gold-700 font-semibold mb-1 uppercase tracking-[0.18em]">Recommended Action</p>
                  <p className="text-sm text-navy-800">{caseData.recommended_action}</p>
                </div>
              )}

              {caseData.recovery_suggestions && caseData.recovery_suggestions.length > 0 && (
                <div className="mt-4 p-4 bg-navy-50 rounded-2xl">
                  <p className="text-xs text-navy-600 font-semibold mb-3 uppercase tracking-[0.18em]">Service Recovery Suggestions</p>
                  <div className="space-y-2">
                    {caseData.recovery_suggestions.map((suggestion: string) => (
                      <div key={suggestion} className="flex gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-gold-500" />
                        <p className="text-sm text-navy-800">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Tasks */}
            {caseData.tasks && caseData.tasks.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-navy-950 mb-3">Tasks Created</h3>
                <div className="space-y-3">
                  {caseData.tasks.map((task: any) => (
                    <div key={task.task_id} className="flex flex-col gap-3 p-3 bg-sand-50 rounded-xl sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full ${task.status === 'Pending' ? 'bg-amber-400' : 'bg-green-400'}`} />
                        <span className="text-sm text-navy-800">{task.title}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <span className="text-xs text-navy-500">{task.assigned_team}</span>
                        <span className={`status-badge text-xs ${getSeverityColor(task.priority)}`}>{task.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="card">
              <h3 className="font-semibold text-navy-950 mb-3">Actions</h3>
              <div className="grid gap-3 sm:flex sm:flex-wrap">
                <button
                  onClick={() => handleAction('assign')}
                  disabled={actionLoading === 'assign'}
                  className="w-full px-4 py-2 bg-navy-900 text-white text-sm rounded-full hover:bg-navy-800 disabled:opacity-50 sm:w-auto"
                >
                  Assign Team
                </button>
                <button
                  onClick={() => handleAction('in_progress')}
                  disabled={actionLoading === 'in_progress'}
                  className="w-full px-4 py-2 bg-gold-500 text-white text-sm rounded-full hover:bg-gold-600 disabled:opacity-50 sm:w-auto"
                >
                  Mark In Progress
                </button>
                <button
                  onClick={() => handleAction('escalate')}
                  disabled={actionLoading === 'escalate'}
                  className="w-full px-4 py-2 bg-merlot-600 text-white text-sm rounded-full hover:bg-merlot-700 disabled:opacity-50 sm:w-auto"
                >
                  Escalate
                </button>
                <button
                  onClick={() => handleAction('resolve')}
                  disabled={actionLoading === 'resolve'}
                  className="w-full px-4 py-2 bg-green-700 text-white text-sm rounded-full hover:bg-green-800 disabled:opacity-50 sm:w-auto"
                >
                  Resolved by Management
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Case Info */}
            <div className="card">
              <h3 className="font-semibold text-navy-950 mb-3">Case Info</h3>
              <div className="space-y-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <span className="text-sm text-navy-500">Guest</span>
                  <span className="text-sm font-medium">{caseData.guest_name}</span>
                </div>
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <span className="text-sm text-navy-500">Room</span>
                  <span className="text-sm font-medium">{caseData.room_number}</span>
                </div>
                {caseData.loyalty_tier && (
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-sm text-navy-500">Tier</span>
                    <span className="text-sm font-medium">{caseData.loyalty_tier}</span>
                  </div>
                )}
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <span className="text-sm text-navy-500">Team</span>
                  <span className="text-sm font-medium">{caseData.assigned_team}</span>
                </div>
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <span className="text-sm text-navy-500">SLA</span>
                  <span className="text-sm font-medium">{caseData.sla_minutes ? `${caseData.sla_minutes}m` : '-'}</span>
                </div>
                {caseData.sla_minutes ? (
                  <div className="rounded-2xl bg-sand-50 p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`status-badge ${getSLAStatusColor(caseData.sla_status)}`}>
                        {getSLAStatusLabel(caseData.sla_status)}
                      </span>
                      <span className="text-xs text-navy-500">{formatRemainingMinutes(caseData.sla_remaining_minutes)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-sand-200">
                      <div
                        className={`h-full rounded-full ${caseData.sla_status === 'breached' || caseData.sla_status === 'missed' ? 'bg-merlot-500' : caseData.sla_status === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${Math.min(caseData.sla_progress_percent || 0, 100)}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="card">
              <h3 className="font-semibold text-navy-950 mb-4">Progress Timeline</h3>
              <div className="space-y-4">
                {caseData.timeline?.map((entry: any, idx: number) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-gold-500" />
                      {idx < caseData.timeline.length - 1 && <div className="w-0.5 h-full bg-sand-200 mt-1" />}
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-medium text-navy-950">{entry.status}</p>
                      <p className="text-xs text-navy-500">{formatDate(entry.updated_at)}</p>
                      {entry.note && <p className="text-xs text-navy-600 mt-1">{entry.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Closure Feedback */}
            {caseData.closure_feedback && (
              <div className="card">
                <h3 className="font-semibold text-navy-950 mb-3">Guest Closure Feedback</h3>
                <div className="text-center p-4 bg-sand-50 rounded-2xl">
                  <span className="text-3xl">
                    {caseData.closure_feedback.reaction_type === 'satisfied' ? '😊' :
                     caseData.closure_feedback.reaction_type === 'neutral' ? '😐' : '😞'}
                  </span>
                  <p className="text-sm text-navy-700 mt-2 capitalize">{caseData.closure_feedback.reaction_type.replace('_', ' ')}</p>
                  {caseData.closure_feedback.comment && (
                    <p className="mt-3 rounded-xl bg-white p-3 text-left text-xs text-navy-700">
                      {caseData.closure_feedback.comment}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
