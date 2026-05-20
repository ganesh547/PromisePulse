'use client';

import { useState } from 'react';
import Link from 'next/link';

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return 'http://localhost:8000';
};

const ROOMS = ['1205', '1108', '1403', '1002'];

interface CheckInResult {
  checkin_id: string;
  room_number: string;
  guest_full_name: string;
  status: string;
  message: string;
}

export default function FrontDeskPage() {
  const [roomNumber, setRoomNumber] = useState('1205');
  const [guestName, setGuestName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [error, setError] = useState('');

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

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Check-in failed');
      }

      const data: CheckInResult = await res.json();
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-navy-900 px-4 py-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold-400 rounded-lg flex items-center justify-center">
              <span className="text-navy-900 font-bold text-sm">FD</span>
            </div>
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

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Explanation */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-8">
          <h2 className="text-blue-900 font-semibold text-sm mb-2">How Dynamic QR Linking Works</h2>
          <ol className="text-blue-800 text-sm space-y-1 list-decimal list-inside">
            <li>Each room has a <strong>static QR code</strong> permanently assigned (never changes)</li>
            <li>When a guest checks in, the room is <strong>dynamically linked</strong> to their record</li>
            <li>Scanning the QR fetches the <strong>currently active guest</strong> for that room</li>
            <li>On checkout, the link is removed — QR becomes inactive until next check-in</li>
          </ol>
        </div>

        {/* Check-In Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Simulate Guest Check-In</h2>
          <form onSubmit={handleCheckIn} className="space-y-4">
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Guest Full Name</label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g., John Doe"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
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
              <p className="text-green-800 font-medium text-sm mb-2">{result.message}</p>
              <div className="text-green-700 text-xs space-y-1">
                <p>Check-in ID: <code className="bg-green-100 px-1 rounded">{result.checkin_id}</code></p>
                <p>Status: <span className="font-medium">{result.status}</span></p>
              </div>
              <div className="mt-3 flex gap-2">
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

        {/* Demo Flow */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Demo Flow</h2>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-navy-800 font-bold text-sm">1</span>
              </div>
              <div>
                <p className="text-gray-900 font-medium text-sm">Check in a guest above</p>
                <p className="text-gray-500 text-xs">This dynamically links the room QR to the guest</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-navy-800 font-bold text-sm">2</span>
              </div>
              <div>
                <p className="text-gray-900 font-medium text-sm">Show the Room QR Card on screen or print it</p>
                <p className="text-gray-500 text-xs">
                  Navigate to{' '}
                  <Link href={`/room/${roomNumber}`} className="text-navy-600 underline">
                    /room/{roomNumber}
                  </Link>{' '}
                  to see the full-screen QR card
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-navy-800 font-bold text-sm">3</span>
              </div>
              <div>
                <p className="text-gray-900 font-medium text-sm">Scan QR from another device (phone)</p>
                <p className="text-gray-500 text-xs">Ensure both devices are on the same WiFi network</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-green-800 font-bold text-sm">4</span>
              </div>
              <div>
                <p className="text-gray-900 font-medium text-sm">Guest sees personalized submission page</p>
                <p className="text-gray-500 text-xs">Their name, room number, and Bonvoy tier are auto-loaded</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
