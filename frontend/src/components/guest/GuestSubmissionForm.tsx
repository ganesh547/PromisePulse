'use client';

import { useState } from 'react';

type Props = {
  context: {
    guest_name: string;
    room_number: string;
    room_type: string;
    bonvoy_tier: string;
    hotel_name: string;
  };
  onSubmit: (message: string) => void;
  onViewRequests: () => void;
  hasActiveCases: boolean;
  error: string;
};

const TIER_STYLES: Record<string, { bg: string; border: string; icon: string; text: string }> = {
  'Member':          { bg: 'bg-gray-100',   border: 'border-gray-400',    icon: 'text-[#4B5563]',  text: 'text-[#4B5563]' },
  'Silver Elite':    { bg: 'bg-gray-100',   border: 'border-gray-500',    icon: 'text-[#6B7280]',  text: 'text-[#6B7280]' },
  'Gold Elite':      { bg: 'bg-amber-50',   border: 'border-[#D4AF37]',   icon: 'text-[#B8960C]',  text: 'text-[#B8960C]' },
  'Platinum Elite':  { bg: 'bg-slate-100',  border: 'border-slate-400',   icon: 'text-[#475569]',  text: 'text-[#475569]' },
  'Titanium Elite':  { bg: 'bg-slate-200',  border: 'border-slate-600',   icon: 'text-[#1e293b]',  text: 'text-[#1e293b]' },
  'Ambassador Elite':{ bg: 'bg-purple-100', border: 'border-purple-500',  icon: 'text-[#5B21B6]',  text: 'text-[#5B21B6]' },
};

function getTierStyle(tier: string) {
  return TIER_STYLES[tier] || TIER_STYLES['Gold Elite'];
}

export default function GuestSubmissionForm({ context, onSubmit, onViewRequests, hasActiveCases, error }: Props) {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const maxLength = 500;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await onSubmit(message.trim());
    setIsSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navy Header */}
      <div className="bg-navy-900 px-4 pt-8 pb-10">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 border-2 border-gold-400/70 rounded-full flex items-center justify-center">
                <span className="text-gold-400 font-display font-bold text-sm">GH</span>
              </div>
              <div>
                <h1 className="text-white font-display font-semibold text-base leading-tight tracking-wide">
                  GRAND HORIZON
                </h1>
                <p className="text-navy-300 text-xs tracking-widest">HOTEL & RESORT</p>
              </div>
            </div>
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-12 h-12 object-contain" />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 px-4 -mt-5">
        <div className="max-w-lg mx-auto space-y-5">

          {/* Guest Details Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 border-b-[3px] border-b-navy-800">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Welcome, {context.guest_name}
                </h2>
                <p className="text-gray-500 text-sm mt-0.5">
                  Room {context.room_number} &bull; Bonvoy {context.bonvoy_tier}
                </p>
              </div>
              {context.bonvoy_tier && (() => {
                const style = getTierStyle(context.bonvoy_tier);
                return (
                  <div className={`w-16 h-16 ${style.bg} border-2 ${style.border} rounded-xl flex flex-col items-center justify-center px-1`}>
                    <svg className={`w-5 h-5 ${style.icon}`} fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <span className={`text-[8px] font-bold ${style.text} uppercase mt-0.5 leading-tight text-center`}>{context.bonvoy_tier}</span>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Message Input Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-gray-600 text-sm leading-relaxed mb-4">
              Type any request, concern, or feedback.<br />
              Our AI will understand it automatically.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, maxLength))}
                  placeholder="The air conditioning in my room is not cooling properly. It feels warm and uncomfortable."
                  className="w-full h-40 p-4 border-2 border-gray-200 rounded-xl resize-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/20 outline-none transition-all text-gray-800 text-base placeholder:text-gray-400"
                  disabled={isSubmitting}
                />
                <span className="absolute bottom-3 right-3 text-xs text-gray-400">
                  {message.length}/{maxLength}
                </span>
              </div>

              {error && (
                <p className="mt-3 text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
              )}

              <button
                type="submit"
                disabled={!message.trim() || isSubmitting}
                className="w-full mt-5 bg-navy-800 text-white px-6 py-4 rounded-xl font-semibold text-base hover:bg-navy-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit'
                )}
              </button>
            </form>
          </div>

          {/* Active Requests Button */}
          {hasActiveCases && (
            <button
              onClick={onViewRequests}
              className="w-full px-6 py-3.5 bg-white border-2 border-navy-200 text-navy-800 rounded-xl font-medium hover:bg-navy-50 transition-all shadow-sm"
            >
              View Active Requests
            </button>
          )}

          {/* Footer */}
          <div className="pb-8 text-center space-y-3">
            <p className="text-gray-400 text-sm">We&apos;re committed to responding quickly.</p>
            <div className="flex items-center justify-center gap-1.5 opacity-50">
              <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-6 h-6 object-contain" />
              <span className="text-gray-400 text-[10px]">Powered by PromisePulse</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
