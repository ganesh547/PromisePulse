'use client';

import { useState, useEffect } from 'react';
import { analyticsApi } from '@/lib/api';
import Link from 'next/link';

type Overview = {
  total_cases: number;
  open_cases: number;
  resolved_cases: number;
  closed_cases: number;
  satisfied_count: number;
  neutral_count: number;
  not_satisfied_count: number;
  sla_compliance_percent: number;
  avg_resolution_minutes: number;
  tickets_closed_this_month: number;
};

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const data = await analyticsApi.getOverview();
      setOverview(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = overview || {
    total_cases: 0, open_cases: 0, resolved_cases: 0, closed_cases: 0,
    satisfied_count: 0, neutral_count: 0, not_satisfied_count: 0,
    sla_compliance_percent: 0, avg_resolution_minutes: 0, tickets_closed_this_month: 0,
  };

  const satisfiedPct = stats.total_cases > 0
    ? Math.round((stats.satisfied_count / Math.max(stats.satisfied_count + stats.neutral_count + stats.not_satisfied_count, 1)) * 100)
    : 0;
  const neutralPct = stats.total_cases > 0
    ? Math.round((stats.neutral_count / Math.max(stats.satisfied_count + stats.neutral_count + stats.not_satisfied_count, 1)) * 100)
    : 0;
  const notSatisfiedPct = stats.total_cases > 0
    ? Math.round((stats.not_satisfied_count / Math.max(stats.satisfied_count + stats.neutral_count + stats.not_satisfied_count, 1)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-sand-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 bg-navy-950 text-white rounded-[1.5rem] sm:rounded-[1.75rem] p-5 sm:p-6 shadow-[0_24px_80px_rgba(15,13,12,0.18)]">
          <div className="min-w-0">
            <p className="eyebrow text-gold-300">Guest Intelligence</p>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold mt-1">KPI Dashboard</h1>
            <p className="text-sand-200 text-sm mt-1">This Month&apos;s Performance</p>
          </div>
          <Link href="/management" className="inline-flex justify-center px-4 py-2 border border-white/20 rounded-full text-sm hover:bg-white/10 transition-colors">
            Back to Cases
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          <div className="card">
            <p className="text-sm text-navy-500">Satisfied Customers</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">{satisfiedPct}%</p>
            <p className="text-xs text-navy-400 mt-1">{stats.satisfied_count} responses</p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">Neutral Customers</p>
            <p className="text-2xl sm:text-3xl font-bold text-amber-600 mt-1">{neutralPct}%</p>
            <p className="text-xs text-navy-400 mt-1">{stats.neutral_count} responses</p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">Not Satisfied</p>
            <p className="text-2xl sm:text-3xl font-bold text-merlot-600 mt-1">{notSatisfiedPct}%</p>
            <p className="text-xs text-navy-400 mt-1">{stats.not_satisfied_count} responses</p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">Tickets Closed</p>
            <p className="text-2xl sm:text-3xl font-bold text-navy-950 mt-1">{stats.tickets_closed_this_month}</p>
            <p className="text-xs text-navy-400 mt-1">this month</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          <div className="card">
            <p className="text-sm text-navy-500">Open Tickets</p>
            <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-1">{stats.open_cases}</p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">SLA Compliance</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">{stats.sla_compliance_percent}%</p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">Avg Resolution Time</p>
            <p className="text-2xl sm:text-3xl font-bold text-navy-950 mt-1">
              {stats.avg_resolution_minutes < 60
                ? `${Math.round(stats.avg_resolution_minutes)}m`
                : `${Math.floor(stats.avg_resolution_minutes / 60)}h ${Math.round(stats.avg_resolution_minutes % 60)}m`}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-navy-500">Total Cases</p>
            <p className="text-2xl sm:text-3xl font-bold text-navy-950 mt-1">{stats.total_cases}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
