'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { managementApi } from '@/lib/api';
import { formatDate, getStatusColor, getSeverityColor, getSentimentColor } from '@/lib/utils';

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-navy-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Case not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Back */}
        <button onClick={() => router.push('/management')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Cases
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-gray-900">Case #{caseData.case_display_id}</h1>
              <span className={`status-badge ${getStatusColor(caseData.status)}`}>{caseData.status}</span>
            </div>
            <p className="text-gray-500 text-sm mt-1">Created: {formatDate(caseData.created_at)}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Original Message */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Original Message</h3>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-800">{caseData.message_text}</p>
              </div>
            </div>

            {/* AI Summary */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">AI Summary</h3>
              <p className="text-gray-700">{caseData.summary}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-xs text-gray-500">Type</p>
                  <p className="font-medium">{caseData.message_type}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-medium">{caseData.category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Sentiment</p>
                  <span className={`status-badge ${getSentimentColor(caseData.sentiment)}`}>{caseData.sentiment}</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Severity</p>
                  <span className={`status-badge ${getSeverityColor(caseData.severity)}`}>{caseData.severity}</span>
                </div>
              </div>

              {caseData.recommended_action && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-600 font-medium mb-1">Recommended Action</p>
                  <p className="text-sm text-blue-800">{caseData.recommended_action}</p>
                </div>
              )}
            </div>

            {/* Tasks */}
            {caseData.tasks && caseData.tasks.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Tasks Created</h3>
                <div className="space-y-3">
                  {caseData.tasks.map((task: any) => (
                    <div key={task.task_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${task.status === 'Pending' ? 'bg-amber-400' : 'bg-green-400'}`} />
                        <span className="text-sm text-gray-800">{task.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{task.assigned_team}</span>
                        <span className={`status-badge text-xs ${getSeverityColor(task.priority)}`}>{task.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleAction('assign')}
                  disabled={actionLoading === 'assign'}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  Assign Team
                </button>
                <button
                  onClick={() => handleAction('in_progress')}
                  disabled={actionLoading === 'in_progress'}
                  className="px-4 py-2 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700 disabled:opacity-50"
                >
                  Mark In Progress
                </button>
                <button
                  onClick={() => handleAction('escalate')}
                  disabled={actionLoading === 'escalate'}
                  className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Escalate
                </button>
                <button
                  onClick={() => handleAction('resolve')}
                  disabled={actionLoading === 'resolve'}
                  className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50"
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
              <h3 className="font-semibold text-gray-900 mb-3">Case Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Guest</span>
                  <span className="text-sm font-medium">{caseData.guest_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Room</span>
                  <span className="text-sm font-medium">{caseData.room_number}</span>
                </div>
                {caseData.bonvoy_tier && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Tier</span>
                    <span className="text-sm font-medium">{caseData.bonvoy_tier}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Team</span>
                  <span className="text-sm font-medium">{caseData.assigned_team}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">SLA</span>
                  <span className="text-sm font-medium">{caseData.sla_minutes ? `${caseData.sla_minutes}m` : '-'}</span>
                </div>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Progress Timeline</h3>
              <div className="space-y-4">
                {caseData.timeline?.map((entry: any, idx: number) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-navy-600" />
                      {idx < caseData.timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-medium text-gray-900">{entry.status}</p>
                      <p className="text-xs text-gray-500">{formatDate(entry.updated_at)}</p>
                      {entry.note && <p className="text-xs text-gray-600 mt-1">{entry.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Closure Feedback */}
            {caseData.closure_feedback && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Guest Closure Feedback</h3>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <span className="text-3xl">
                    {caseData.closure_feedback.reaction_type === 'satisfied' ? '😊' :
                     caseData.closure_feedback.reaction_type === 'neutral' ? '😐' : '😞'}
                  </span>
                  <p className="text-sm text-gray-700 mt-2 capitalize">{caseData.closure_feedback.reaction_type.replace('_', ' ')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
