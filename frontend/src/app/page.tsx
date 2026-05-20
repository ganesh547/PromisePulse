'use client';

import Link from 'next/link';

export default function HomePage() {
  const rooms = [
    { number: '1205', guest: 'Rahul Sharma', tier: 'Gold' },
    { number: '1108', guest: 'Ananya Iyer', tier: 'Silver' },
    { number: '1403', guest: 'Vikram Patel', tier: 'Platinum' },
    { number: '1002', guest: 'Unoccupied', tier: '' },
  ];

  return (
    <div className="min-h-screen bg-sand-50">
      <header className="border-b border-sand-200/80 bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 py-4 sm:py-5 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-11 h-11 object-contain" />
            <div className="min-w-0">
              <p className="eyebrow">PromisePulse AI</p>
              <h1 className="truncate text-base sm:text-lg font-semibold text-navy-950">Grand Horizon Guest Intelligence</h1>
            </div>
          </div>
          <Link href="/management" className="hidden sm:inline-flex btn-primary px-5 py-2.5 text-sm">
            Open Management
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-5 py-6 sm:py-10 lg:py-14">
        <section className="relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-navy-950 text-white shadow-[0_30px_90px_rgba(15,13,12,0.25)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(185,147,84,0.35),transparent_24rem),linear-gradient(120deg,rgba(15,13,12,0.95),rgba(47,41,38,0.86))]" />
          <div className="relative grid lg:grid-cols-[1.15fr_0.85fr] gap-6 sm:gap-10 p-5 sm:p-8 md:p-12">
            <div>
              <p className="eyebrow text-gold-300">Hotel Operations Suite</p>
              <h2 className="mt-4 sm:mt-5 text-3xl sm:text-4xl md:text-6xl font-display font-semibold leading-tight">
                Service recovery with a luxury guest touch.
              </h2>
              <p className="mt-4 sm:mt-5 max-w-2xl text-sand-200 text-base sm:text-lg leading-7 sm:leading-8">
                A premium hotel experience for guest requests, sentiment detection,
                and management follow-up across rooms and loyalty tiers.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link href="/frontdesk" className="btn-gold text-center">
                  Open Front Desk
                </Link>
                <Link
                  href="/management/analytics"
                  className="px-6 py-3 rounded-full border border-white/20 text-white font-semibold text-center hover:bg-white/10 transition-all"
                >
                  Review Analytics
                </Link>
              </div>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-[1.25rem] sm:rounded-[1.5rem] p-4 sm:p-5 backdrop-blur-md self-end">
              <p className="text-xs uppercase tracking-[0.22em] text-gold-200 mb-4">Today at a glance</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['4', 'Rooms Ready'],
                  ['Platinum', 'Top Tier Guest'],
                  ['12m', 'Avg Response'],
                  ['98%', 'SLA Target'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl bg-white/10 p-4">
                    <p className="text-2xl font-semibold">{value}</p>
                    <p className="text-xs text-sand-200 mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Cards */}
        <div className="grid md:grid-cols-3 gap-4 sm:gap-6 my-6 sm:my-10">
          <Link
            href="/frontdesk"
            className="card-elevated sm:p-8 hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2 sm:mb-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-sand-100 rounded-2xl flex shrink-0 items-center justify-center group-hover:bg-gold-100 transition-colors">
                <svg className="w-7 h-7 text-gold-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <p className="eyebrow">Front Desk</p>
                <h2 className="text-xl font-semibold text-navy-950 mt-1">Room Check-In</h2>
                <p className="text-navy-500">Link guests to rooms and manage checkout readiness</p>
              </div>
            </div>
          </Link>

          <Link
            href="/management"
            className="card-elevated sm:p-8 hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2 sm:mb-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-sand-100 rounded-2xl flex shrink-0 items-center justify-center group-hover:bg-gold-100 transition-colors">
                <svg className="w-7 h-7 text-navy-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <div>
                <p className="eyebrow">Operations</p>
                <h2 className="text-xl font-semibold text-navy-950 mt-1">Hotel Management Board</h2>
                <p className="text-navy-500">View cases, analytics and operations</p>
              </div>
            </div>
          </Link>

          <Link
            href="/management/analytics"
            className="card-elevated sm:p-8 hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2 sm:mb-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-sand-100 rounded-2xl flex shrink-0 items-center justify-center group-hover:bg-gold-100 transition-colors">
                <svg className="w-7 h-7 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="eyebrow">Insights</p>
                <h2 className="text-xl font-semibold text-navy-950 mt-1">Analytics Dashboard</h2>
                <p className="text-navy-500">KPIs, trends and guest satisfaction</p>
              </div>
            </div>
          </Link>
        </div>

        <section>
          <div className="mb-6 text-center sm:mb-8">
            <p className="eyebrow">Guest Entry Points</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-display font-semibold text-navy-950">
              Room QR Simulation
            </h2>
            <p className="mt-3 text-navy-500">
              Click a room card below to simulate scanning the room QR code
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {rooms.map((room) => (
              <Link
                key={room.number}
                href={`/room/${room.number}`}
                className="group rounded-[1.5rem] bg-white p-5 shadow-[0_18px_60px_rgba(47,41,38,0.08)] border border-sand-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(47,41,38,0.12)]"
              >
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-navy-950 shadow-[0_12px_35px_rgba(15,13,12,0.24)] ring-4 ring-gold-100">
                    <span className="font-display text-lg font-bold text-gold-300">GH</span>
                  </div>
                  <p className="mb-1 text-xs uppercase tracking-[0.3em] text-navy-400">Room</p>
                  <p className="text-3xl font-bold text-navy-950">{room.number}</p>
                  <div className="my-4 h-px bg-gradient-to-r from-transparent via-sand-300 to-transparent" />
                  <p className="text-sm font-medium text-navy-700">{room.guest}</p>
                  {room.tier && (
                    <span className="mt-2 inline-block rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">
                      {room.tier}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
