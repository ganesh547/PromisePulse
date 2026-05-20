'use client';

import { useState } from 'react';

type Props = {
  context: {
    guest_name: string;
    room_number: string;
    room_type: string;
    loyalty_tier?: string;
    hotel_name: string;
  };
  onSubmit: (message: string) => void;
  onViewRequests: () => void;
  hasActiveCases: boolean;
  error: string;
};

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
    <div className="min-h-screen bg-sand-50">
      {/* Header */}
      <div className="bg-navy-950 text-white px-4 pt-6 sm:pt-8 pb-24 rounded-b-[1.75rem] sm:rounded-b-[2rem] shadow-[0_24px_80px_rgba(15,13,12,0.25)]">
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-lg mx-auto">
          <div className="flex min-w-0 items-center gap-3">
            <div className="w-11 h-11 bg-white rounded-full flex shrink-0 items-center justify-center ring-4 ring-gold-400/25">
              <span className="text-navy-950 font-bold text-sm tracking-[0.16em]">GH</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-300 mb-0.5">Guest Concierge</p>
              <h1 className="truncate text-white font-display font-semibold text-lg leading-tight">
                {context.hotel_name.split(' ').slice(0, 2).join(' ')}
              </h1>
              <p className="truncate text-sand-200 text-xs">{context.hotel_name}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {context.loyalty_tier && (
              <span className="px-3 py-1 bg-gold-400/15 text-gold-200 text-xs font-semibold rounded-full border border-gold-300/30">
                {context.loyalty_tier}
              </span>
            )}
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-10 h-10 object-contain" />
          </div>
        </div>
      </div>

      {/* Welcome Card */}
      <div className="px-4 max-w-lg mx-auto -mt-16 pb-8">
        <div className="bg-white rounded-[1.5rem] border border-sand-200 p-5 mb-4 sm:mb-5 shadow-[0_18px_60px_rgba(47,41,38,0.12)]">
          <p className="eyebrow">Welcome</p>
          <p className="text-navy-950 text-lg sm:text-xl font-display font-semibold mt-1">
            Welcome, {context.guest_name}
          </p>
          <p className="text-navy-500 text-sm mt-1">
            Room {context.room_number} &bull; {context.loyalty_tier ? `Loyalty ${context.loyalty_tier}` : context.room_type}
          </p>
        </div>

        {/* Message Form */}
        <div className="bg-white rounded-[1.5rem] shadow-[0_18px_60px_rgba(47,41,38,0.1)] border border-sand-200 p-5 sm:p-6">
          <p className="eyebrow mb-2">How may we assist?</p>
          <p className="text-navy-600 text-sm mb-4 leading-6">
            Type any request, concern, or feedback. Our service team will route it to the right department.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, maxLength))}
                placeholder="The air conditioning in my room is not cooling properly. It feels warm and uncomfortable."
                className="w-full h-36 p-4 text-base border border-sand-300 rounded-2xl resize-none focus:border-gold-400 focus:ring-4 focus:ring-gold-100 outline-none transition-all text-navy-900 placeholder:text-navy-300 bg-sand-50/50"
                disabled={isSubmitting}
              />
              <span className="absolute bottom-3 right-3 text-xs text-navy-400">
                {message.length}/{maxLength}
              </span>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={!message.trim() || isSubmitting}
              className="w-full mt-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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

          {/* Active Requests Button */}
          {hasActiveCases && (
            <button
              onClick={onViewRequests}
              className="w-full mt-3 px-6 py-3 border border-sand-300 text-navy-800 rounded-full font-semibold hover:bg-sand-100 transition-all"
            >
              View My Requests
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-navy-500 text-xs">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Your message is secure and private.
          </div>
          <p className="text-navy-400 text-xs">We&apos;re committed to responding quickly.</p>
        </div>
      </div>
    </div>
  );
}
