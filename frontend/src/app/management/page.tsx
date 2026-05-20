'use client';

import { useState, useEffect } from 'react';
import { managementApi } from '@/lib/api';
import { formatDate, getStatusColor, getSeverityColor, getSentimentColor, formatSLA } from '@/lib/utils';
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
  assigned_team: string;
  status: string;
  created_at: string;
};

export default function ManagementPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCases();
  }, [filterStatus, filterTeam]);

  async function loadCases() {
    try {
      setLoading(true);
      const data = await managementApi.listCases({
        status: filterStatus || undefined,
        team: filterTeam || undefined,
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar + Main Layout */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-navy-900 text-white p-6 hidden lg:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-gold-400 rounded-lg flex items-center justify-center">
              <span className="text-navy-900 font-bold text-sm">PP</span>
            </div>
            <span className="font-display font-semibold">PromisePulse AI</span>
          </div>

          <nav className="space-y-1">
            {[
              { label: 'Dashboard', href: '/management', active: true },
              { label: 'Cases', href: '/management' },
              { label: 'Analytics', href: '/management/analytics' },
              { label: 'Teams', href: '#' },
              { label: 'Settings', href: '#' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  item.active ? 'bg-white/10 text-white font-medium' : 'text-navy-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="absolute bottom-6 left-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-navy-600 rounded-full flex items-center justify-center text-xs font-medium">PM</div>
              <div>
                <p className="text-sm font-medium">Priya Mehta</p>
                <p className="text-xs text-navy-400">Hotel Manager</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Cases Overview</h1>
                <p className="text-gray-500 text-sm mt-1">Grand Horizon Hotel &bull; {new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cases..."
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-700/20 focus:border-navy-700 outline-none"
                />
                <button onClick={loadCases} className="p-2 hover:bg-gray-100 rounded-lg">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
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
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
              >
                <option value="">All Teams</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Engineering">Engineering</option>
                <option value="Front Desk">Front Desk</option>
                <option value="Guest Relations">Guest Relations</option>
                <option value="F&B">F&B</option>
                <option value="Duty Manager">Duty Manager</option>
              </select>
            </div>

            {/* Cases Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Room / Guest</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Case ID</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Sentiment</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Severity</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">SLA</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Team</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="text-center py-12 text-gray-500">Loading cases...</td>
                      </tr>
                    ) : filteredCases.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center py-12 text-gray-500">
                          No cases found. Submit a guest message to create one.
                        </td>
                      </tr>
                    ) : (
                      filteredCases.map((c) => (
                        <tr key={c.case_id} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors">
                          <td className="px-4 py-3">
                            <Link href={`/management/cases/${c.case_id}`} className="block">
                              <p className="font-medium text-gray-900">{c.room_number}</p>
                              <p className="text-xs text-gray-500">{c.guest_name}</p>
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <Link href={`/management/cases/${c.case_id}`} className="font-mono text-xs text-navy-700 hover:underline">
                              {c.case_display_id}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-gray-700">{c.message_type}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{c.category}</td>
                          <td className="px-4 py-3">
                            <span className={`status-badge ${getSentimentColor(c.sentiment)}`}>{c.sentiment}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`status-badge ${getSeverityColor(c.severity)}`}>{c.severity}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{c.sla_minutes ? formatSLA(c.sla_minutes) : '-'}</td>
                          <td className="px-4 py-3 text-gray-700">{c.assigned_team}</td>
                          <td className="px-4 py-3">
                            <span className={`status-badge ${getStatusColor(c.status)}`}>{c.status}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredCases.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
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
