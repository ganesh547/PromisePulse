'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-5">
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-20 h-20 object-contain" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-[#D4AF37] tracking-wide">
            PromisePulse
          </h1>
          <p className="text-[#B8960C] text-base md:text-lg mt-3 font-display">
            Turning every guest request into a kept promise
          </p>
          <p className="text-[#D4AF37]/50 text-xs mt-4 tracking-widest uppercase">
            Crafted By Team RKAI&apos;V
          </p>
          <p className="text-navy-400 text-sm mt-6 uppercase tracking-wider font-medium">
            Demo Console
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid md:grid-cols-2 gap-6">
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
        </div>
      </div>
    </div>
  );
}
