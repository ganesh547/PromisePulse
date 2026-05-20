'use client';

import Link from 'next/link';

export default function HomePage() {
  const rooms = [
    { number: '1205', token: 'GH-RM-1205-QR', guest: 'Rahul Sharma', tier: 'Gold' },
    { number: '1108', token: 'GH-RM-1108-QR', guest: 'Ananya Iyer', tier: 'Silver' },
    { number: '1403', token: 'GH-RM-1403-QR', guest: 'Vikram Patel', tier: 'Platinum' },
    { number: '1002', token: 'GH-RM-1002-QR', guest: 'Unoccupied', tier: '' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gold-400 rounded-full flex items-center justify-center">
              <span className="text-navy-900 font-bold text-lg">PP</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
              PromisePulse AI
            </h1>
          </div>
          <p className="text-navy-200 text-lg">
            Every Guest. Every Voice. — Demo Console
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Link
            href="/management"
            className="card-elevated p-8 hover:shadow-xl transition-all duration-300 group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-navy-100 rounded-xl flex items-center justify-center group-hover:bg-navy-200 transition-colors">
                <svg className="w-7 h-7 text-navy-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-navy-900">Hotel Management Board</h2>
                <p className="text-gray-500">View cases, analytics & operations</p>
              </div>
            </div>
          </Link>

          <Link
            href="/management/analytics"
            className="card-elevated p-8 hover:shadow-xl transition-all duration-300 group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <svg className="w-7 h-7 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-navy-900">Analytics Dashboard</h2>
                <p className="text-gray-500">KPIs, trends & insights</p>
              </div>
            </div>
          </Link>

          <Link
            href="/frontdesk"
            className="card-elevated p-8 hover:shadow-xl transition-all duration-300 group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                <svg className="w-7 h-7 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-navy-900">Front Desk</h2>
                <p className="text-gray-500">Check-in guests & link rooms</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Room QR Simulation */}
        <div className="mb-8">
          <h2 className="text-2xl font-display font-semibold text-white mb-6 text-center">
            Room QR Simulation
          </h2>
          <p className="text-navy-200 text-center mb-8">
            Click a room card below to simulate scanning the room QR code
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {rooms.map((room) => (
            <div key={room.number} className="group">
              <div className="bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl p-6 border border-navy-600 hover:border-gold-400 transition-all duration-300 shadow-lg hover:shadow-xl">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center border-2 border-gold-400/50">
                    <span className="text-gold-400 font-display font-bold text-xl">GH</span>
                  </div>
                  <p className="text-navy-300 text-sm uppercase tracking-wider mb-1">Room</p>
                  <p className="text-4xl font-bold text-white mb-3">{room.number}</p>
                  <div className="h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent mb-3" />
                  <p className="text-white font-medium text-sm">{room.guest}</p>
                  {room.tier && (
                    <span className="inline-block mt-2 px-3 py-1 bg-gold-400/20 text-gold-400 text-xs font-medium rounded-full">
                      {room.tier}
                    </span>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Link
                      href={`/guest/${room.token}`}
                      className="flex-1 px-3 py-2 bg-white/10 text-white text-xs font-medium rounded-lg hover:bg-white/20 transition-colors"
                    >
                      Open Guest Page
                    </Link>
                    <Link
                      href={`/room/${room.number}`}
                      className="flex-1 px-3 py-2 bg-gold-400/20 text-gold-400 text-xs font-medium rounded-lg hover:bg-gold-400/30 transition-colors"
                    >
                      View QR Card
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
