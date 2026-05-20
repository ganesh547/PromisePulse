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
    <div className="min-h-screen bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold-400 rounded-full flex items-center justify-center">
              <span className="text-navy-900 font-bold text-sm">GH</span>
            </div>
            <div>
              <h1 className="text-white font-display font-semibold text-lg leading-tight">
                {context.hotel_name.split(' ').slice(0, 2).join(' ')}
              </h1>
              <p className="text-navy-300 text-xs">{context.hotel_name}</p>
            </div>
          </div>
          {context.bonvoy_tier && (
            <span className="px-3 py-1 bg-gold-400/20 text-gold-400 text-xs font-semibold rounded-full border border-gold-400/30">
              {context.bonvoy_tier}
            </span>
          )}
        </div>
      </div>

      {/* Welcome Card */}
      <div className="px-4 max-w-lg mx-auto">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6">
          <p className="text-white text-lg font-medium">
            Welcome, {context.guest_name}
          </p>
          <p className="text-navy-300 text-sm mt-1">
            Room {context.room_number} &bull; {context.bonvoy_tier ? `Bonvoy ${context.bonvoy_tier}` : context.room_type}
          </p>
        </div>

        {/* Message Form */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <p className="text-gray-700 text-sm mb-4">
            Type any request, concern, or feedback. Our AI will understand it automatically.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, maxLength))}
                placeholder="The air conditioning in my room is not cooling properly. It feels warm and uncomfortable."
                className="w-full h-32 p-4 border-2 border-gray-200 rounded-xl resize-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/20 outline-none transition-all text-gray-800 placeholder:text-gray-400"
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
              className="w-full mt-3 px-6 py-3 border-2 border-navy-200 text-navy-800 rounded-xl font-medium hover:bg-navy-50 transition-all"
            >
              View Active Requests
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-navy-400 text-xs">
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
