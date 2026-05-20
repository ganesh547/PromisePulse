'use client';

import { useState, useEffect } from 'react';
import { managementApi } from '@/lib/api';
import {
  formatDate,
  formatRemainingMinutes,
  formatSLA,
  getSLAStatusColor,
  getSLAStatusLabel,
  getStatusColor,
  getSeverityColor,
  getSentimentColor,
} from '@/lib/utils';
import Link from 'next/link';

type CaseItem = {
  case_id: string;
  case_display_id: string;
  room_number: string;
  guest_name: string;
  message_type: string;
  category: string;
  sentiment: string;
  severity: string;
  sla_minutes: number;
  sla_due_at: string | null;
  sla_remaining_minutes: number | null;
  sla_status: string | null;
  sla_progress_percent: number;
  requires_escalation: boolean;
  assigned_team: string;
  status: string;
  created_at: string;
};

export default function ManagementPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCases();
  }, [filterStatus, filterTeam, filterSeverity]);

  async function loadCases() {
    try {
      setLoading(true);
      const data = await managementApi.listCases({
        status: filterStatus || undefined,
        team: filterTeam || undefined,
        severity: filterSeverity || undefined,
      });
      setCases(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filteredCases = search
    ? cases.filter(c =>
        c.guest_name.toLowerCase().includes(search.toLowerCase()) ||
        c.case_display_id.toLowerCase().includes(search.toLowerCase()) ||
        c.room_number.includes(search)
      )
    : cases;
  const slaAlertCount = filteredCases.filter(c => c.sla_status === 'warning' || c.sla_status === 'breached').length;
  const escalationCount = filteredCases.filter(c => c.status === 'Escalated' || c.requires_escalation).length;
  const navItems = [
    { label: 'Dashboard', href: '/management', active: true },
    { label: 'Cases', href: '/management' },
    { label: 'Analytics', href: '/management/analytics' },
    { label: 'Teams', href: '#' },
    { label: 'Settings', href: '#' },
  ];

  return (
    <div className="min-h-screen bg-sand-50">
      {/* Sidebar + Main Layout */}
      <div className="flex min-w-0">
        {/* Sidebar */}
        <aside className="w-72 min-h-screen bg-navy-950 text-white p-6 hidden lg:block shadow-[20px_0_80px_rgba(15,13,12,0.18)] relative">
          <div className="flex items-center gap-3 mb-8">
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-12 h-12 object-contain" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-300">PromisePulse AI</p>
              <span className="font-display font-semibold text-lg">Grand Horizon</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  item.active ? 'bg-white text-navy-950 font-semibold shadow-lg' : 'text-sand-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="absolute bottom-6 left-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gold-400 rounded-full flex items-center justify-center text-xs font-bold text-navy-950">PM</div>
              <div>
                <p className="text-sm font-medium">Priya Mehta</p>
                <p className="text-xs text-sand-300">Hotel Manager</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-4 rounded-[1.25rem] bg-navy-950 p-4 text-white shadow-[0_18px_60px_rgba(15,13,12,0.16)] lg:hidden">
              <div className="mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex shrink-0 items-center justify-center ring-4 ring-gold-400/20">
                  <span className="text-navy-950 font-bold text-xs tracking-[0.16em]">PP</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-gold-300">PromisePulse AI</p>
                  <span className="block truncate font-display font-semibold text-lg">Grand Horizon</span>
                </div>
              </div>
              <nav className="flex gap-2 overflow-x-auto pb-1">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors ${
                      item.active ? 'bg-white text-navy-950 font-semibold' : 'bg-white/10 text-sand-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8 bg-white border border-sand-200 rounded-[1.5rem] p-5 sm:p-6 shadow-[0_18px_60px_rgba(47,41,38,0.08)]">
              <div className="min-w-0">
                <p className="eyebrow">Operations Dashboard</p>
                <h1 className="text-2xl sm:text-3xl font-display font-semibold text-navy-950 mt-1">Cases Overview</h1>
                <p className="text-navy-500 text-sm mt-1">Grand Horizon Hotel &bull; {new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cases..."
                  className="w-full px-4 py-2.5 border border-sand-300 rounded-full text-sm focus:ring-4 focus:ring-gold-100 focus:border-gold-400 outline-none bg-sand-50/70 sm:w-64"
                />
                <button onClick={loadCases} className="inline-flex items-center justify-center p-2.5 hover:bg-sand-100 rounded-full transition-colors">
                  <svg className="w-5 h-5 text-navy-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="grid gap-3 mb-6 sm:flex sm:flex-wrap">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-sand-300 rounded-full text-sm bg-white focus:border-gold-400 outline-none sm:w-auto"
              >
                <option value="">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Escalated">Escalated</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>

              <select
                value={filterTeam}
                onChange={(e) => setFilterTeam(e.target.value)}
                className="w-full px-4 py-2 border border-sand-300 rounded-full text-sm bg-white focus:border-gold-400 outline-none sm:w-auto"
              >
                <option value="">All Teams</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Engineering">Engineering</option>
                <option value="Front Desk">Front Desk</option>
                <option value="Guest Relations">Guest Relations</option>
                <option value="F&B">F&B</option>
                <option value="Duty Manager">Duty Manager</option>
              </select>

              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="w-full px-4 py-2 border border-sand-300 rounded-full text-sm bg-white focus:border-gold-400 outline-none sm:w-auto"
              >
                <option value="">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {(slaAlertCount > 0 || escalationCount > 0) && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                {slaAlertCount > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">SLA attention needed</p>
                    <p className="mt-1 text-xs text-amber-800">
                      {slaAlertCount} case{slaAlertCount !== 1 ? 's are' : ' is'} at risk or breached.
                    </p>
                  </div>
                )}
                {escalationCount > 0 && (
                  <div className="rounded-2xl border border-merlot-100 bg-merlot-50 p-4">
                    <p className="text-sm font-semibold text-merlot-900">Manager visibility</p>
                    <p className="mt-1 text-xs text-merlot-800">
                      {escalationCount} case{escalationCount !== 1 ? 's have' : ' has'} escalation signals.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Cases Table */}
            <div className="bg-white rounded-[1.5rem] shadow-[0_18px_60px_rgba(47,41,38,0.08)] border border-sand-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-[920px] w-full text-sm">
                  <thead>
                    <tr className="border-b border-sand-200 bg-sand-50">
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Room / Guest</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Case ID</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Type</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Category</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Sentiment</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Severity</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">SLA</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Team</th>
                      <th className="text-left px-4 py-4 font-semibold text-navy-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="text-center py-12 text-navy-500">Loading cases...</td>
                      </tr>
                    ) : filteredCases.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center py-12 text-navy-500">
                          No cases found. Submit a guest message to create one.
                        </td>
                      </tr>
                    ) : (
                      filteredCases.map((c) => (
                        <tr key={c.case_id} className="border-b border-sand-100 hover:bg-sand-50 cursor-pointer transition-colors">
                          <td className="px-4 py-3">
                            <Link href={`/management/cases/${c.case_id}`} className="block">
                              <p className="font-medium text-navy-950">{c.room_number}</p>
                              <p className="text-xs text-navy-500">{c.guest_name}</p>
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <Link href={`/management/cases/${c.case_id}`} className="font-mono text-xs text-gold-700 hover:underline">
                              {c.case_display_id}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-navy-700">{c.message_type}</span>
                          </td>
                          <td className="px-4 py-3 text-navy-700">{c.category}</td>
                          <td className="px-4 py-3">
                            <span className={`status-badge ${getSentimentColor(c.sentiment)}`}>{c.sentiment}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`status-badge ${getSeverityColor(c.severity)}`}>{c.severity}</span>
                          </td>
                          <td className="px-4 py-3">
                            {c.sla_minutes ? (
                              <div className="space-y-1">
                                <p className="text-navy-700">{formatSLA(c.sla_minutes)}</p>
                                <span className={`status-badge ${getSLAStatusColor(c.sla_status)}`}>
                                  {getSLAStatusLabel(c.sla_status)}
                                </span>
                                {c.sla_status !== 'met' && c.sla_status !== 'missed' && (
                                  <p className="text-xs text-navy-400">{formatRemainingMinutes(c.sla_remaining_minutes)}</p>
                                )}
                              </div>
                            ) : (
                              <span className="text-navy-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-navy-700">{c.assigned_team}</td>
                          <td className="px-4 py-3">
                            <div className="space-y-1">
                              <span className={`status-badge ${getStatusColor(c.status)}`}>{c.status}</span>
                              {c.requires_escalation && (
                                <p className="text-xs font-medium text-merlot-700">Auto-escalated</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredCases.length > 0 && (
                <div className="px-4 py-3 border-t border-sand-100 text-sm text-navy-500">
                  Showing {filteredCases.length} case{filteredCases.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
