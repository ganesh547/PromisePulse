'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

function getApiBase() {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return 'http://localhost:8000';
}

const ROOMS = ['1205', '1108', '1403', '1002'];

const TIER_COLORS: Record<string, string> = {
  'Member': 'bg-gray-100 text-gray-700',
  'Silver Elite': 'bg-gray-200 text-gray-700',
  'Gold Elite': 'bg-amber-100 text-amber-800',
  'Platinum Elite': 'bg-slate-200 text-slate-700',
  'Titanium Elite': 'bg-slate-300 text-slate-800',
  'Ambassador Elite': 'bg-purple-100 text-purple-800',
};

interface GuestSuggestion {
  guest_id: string;
  full_name: string;
  bonvoy_tier: string | null;
  email: string | null;
  mobile_number: string | null;
}

interface ActiveCheckin {
  checkin_id: string;
  guest_name: string;
  bonvoy_tier: string | null;
  room_number: string;
  room_type: string | null;
  checkin_date: string | null;
}

interface CheckInResult {
  checkin_id: string;
  room_number: string;
  guest_full_name: string;
  bonvoy_tier: string | null;
  status: string;
  message: string;
}

export default function FrontDeskPage() {
  const [roomNumber, setRoomNumber] = useState('1205');
  const [guestName, setGuestName] = useState('');
  const [suggestions, setSuggestions] = useState<GuestSuggestion[]>([]);
  const [selectedGuest, setSelectedGuest] = useState<GuestSuggestion | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [error, setError] = useState('');
  const [activeCheckins, setActiveCheckins] = useState<ActiveCheckin[]>([]);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [searchCheckin, setSearchCheckin] = useState('');

  const filteredCheckins = activeCheckins.filter((ci) =>
    ci.guest_name.toLowerCase().includes(searchCheckin.toLowerCase())
  );

  const fetchActiveCheckins = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}/frontdesk/active-checkins`);
      if (res.ok) {
        const data = await res.json();
        setActiveCheckins(data);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    fetchActiveCheckins();
  }, [fetchActiveCheckins]);

  const searchGuests = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`${getApiBase()}/frontdesk/guests/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data);
        setShowSuggestions(true);
      }
    } catch { /* ignore */ }
  };

  const handleGuestNameChange = (value: string) => {
    setGuestName(value);
    setSelectedGuest(null);
    setError('');
    setResult(null);
    searchGuests(value);
  };

  const selectGuest = (guest: GuestSuggestion) => {
    setGuestName(guest.full_name);
    setSelectedGuest(guest);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setError('Please enter guest name');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${getApiBase()}/frontdesk/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_number: roomNumber,
          guest_full_name: guestName.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'Check-in failed');
      }

      setResult(data);
      setGuestName('');
      setSelectedGuest(null);
      fetchActiveCheckins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (checkinId: string) => {
    setCheckingOut(checkinId);
    try {
      const res = await fetch(`${getApiBase()}/frontdesk/checkout/${checkinId}`, {
        method: 'POST',
      });
      if (res.ok) {
        fetchActiveCheckins();
      } else {
        const data = await res.json();
        alert(data.detail || 'Checkout failed');
      }
    } catch {
      alert('Checkout failed');
    } finally {
      setCheckingOut(null);
    }
  };

  const getTierBadge = (tier: string | null) => {
    if (!tier) return null;
    const colorClass = TIER_COLORS[tier] || 'bg-gray-100 text-gray-700';
    return (
      <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
        {tier}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-navy-900 px-4 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="text-white font-display font-semibold text-lg">Front Desk Console</h1>
              <p className="text-navy-300 text-xs">Guest Check-In & Room Assignment</p>
            </div>
          </div>
          <Link href="/" className="text-navy-300 text-sm hover:text-white transition-colors">
            ← Back to Demo
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Check-In Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Check In Guest</h2>
          <form onSubmit={handleCheckIn} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
                <select
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                >
                  {ROOMS.map((r) => (
                    <option key={r} value={r}>Room {r}</option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Guest Name</label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => handleGuestNameChange(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Start typing guest name..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                />
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                    {suggestions.map((g) => (
                      <button
                        key={g.guest_id}
                        type="button"
                        onClick={() => selectGuest(g)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between border-b border-gray-50 last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{g.full_name}</p>
                          <p className="text-xs text-gray-500">{g.email}</p>
                        </div>
                        {getTierBadge(g.bonvoy_tier)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Guest Preview */}
            {selectedGuest && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-blue-900 font-medium text-sm">{selectedGuest.full_name}</p>
                  <p className="text-blue-700 text-xs">
                    {selectedGuest.mobile_number} &bull; {selectedGuest.email}
                  </p>
                </div>
                {getTierBadge(selectedGuest.bonvoy_tier)}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !guestName.trim()}
              className="w-full py-3 bg-navy-800 text-white rounded-xl font-medium hover:bg-navy-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Check In Guest'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-green-800 font-medium text-sm">{result.message}</p>
              <div className="mt-2 flex gap-2">
                <Link
                  href={`/room/${result.room_number}`}
                  className="px-3 py-1.5 bg-navy-800 text-white text-xs rounded-lg hover:bg-navy-700 transition-colors"
                >
                  View Room QR Card
                </Link>
                <Link
                  href={`/guest/GH-RM-${result.room_number}-QR`}
                  className="px-3 py-1.5 bg-white border border-navy-200 text-navy-800 text-xs rounded-lg hover:bg-navy-50 transition-colors"
                >
                  Open Guest Page
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Active Check-ins Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Checked-In Guests</h2>
            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
              {activeCheckins.length} Active
            </span>
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchCheckin}
              onChange={(e) => setSearchCheckin(e.target.value)}
              placeholder="Search checked-in guests by name..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-navy-500 focus:border-transparent"
            />
          </div>

          {activeCheckins.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No guests currently checked in.</p>
          ) : (
            <div className="overflow-y-auto max-h-80 border border-gray-100 rounded-xl">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50 z-10">
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Guest</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Tier</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Room</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Type</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Checked In</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-600">Links</th>
                    <th className="text-right py-3 px-3 font-medium text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCheckins.map((ci) => (
                    <tr key={ci.checkin_id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-3 font-medium text-gray-900">{ci.guest_name}</td>
                      <td className="py-3 px-3">{getTierBadge(ci.bonvoy_tier)}</td>
                      <td className="py-3 px-3 text-gray-700">{ci.room_number}</td>
                      <td className="py-3 px-3 text-gray-500">{ci.room_type || '-'}</td>
                      <td className="py-3 px-3 text-gray-500">
                        {ci.checkin_date ? new Date(ci.checkin_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-col gap-1">
                          <Link
                            href={`/room/${ci.room_number}`}
                            className="px-2 py-1 bg-navy-50 border border-navy-200 text-navy-700 text-xs font-medium rounded text-center hover:bg-navy-100 transition-colors"
                          >
                            QR Card
                          </Link>
                          <Link
                            href={`/guest/GH-RM-${ci.room_number}-QR`}
                            className="px-2 py-1 bg-green-50 border border-green-200 text-green-700 text-xs font-medium rounded text-center hover:bg-green-100 transition-colors"
                          >
                            Guest Page
                          </Link>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleCheckout(ci.checkin_id)}
                          disabled={checkingOut === ci.checkin_id}
                          className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          {checkingOut === ci.checkin_id ? 'Processing...' : 'Check Out'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCheckins.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-400 text-sm">
                        No guests match &ldquo;{searchCheckin}&rdquo;
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
