'use client';

type Props = {
  result: {
    case_display_id: string | null;
    summary: string;
  };
  onBack: () => void;
};

export default function GuestApology({ result, onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-display font-bold text-white mb-3">
            We&apos;re Sorry
          </h2>
          <p className="text-navy-200 text-lg">
            We sincerely apologize for your experience.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <p className="text-gray-700 mb-4">
            Your feedback has been noted and escalated to our management team. We take this very seriously.
          </p>
          <div className="bg-navy-50 rounded-xl p-4">
            <p className="text-sm text-navy-700 font-medium">
              A manager will personally follow up to ensure we improve. Thank you for helping us serve you better.
            </p>
          </div>
          {result.case_display_id && (
            <p className="mt-4 text-sm text-gray-500">
              Reference: <span className="font-mono font-medium">{result.case_display_id}</span>
            </p>
          )}
        </div>

        <button
          onClick={onBack}
          className="w-full px-6 py-3 border-2 border-white/20 text-white rounded-xl font-medium hover:bg-white/5 transition-all"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
