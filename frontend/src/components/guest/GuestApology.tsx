'use client';

type Props = {
  result: {
    case_display_id: string | null;
    summary: string;
    sla_minutes?: number;
    requires_escalation?: boolean;
  };
  onBack: () => void;
  onViewRequests: () => void;
};

export default function GuestApology({ result, onBack, onViewRequests }: Props) {
  return (
    <div className="luxury-shell flex items-center justify-center p-4 py-8 sm:p-6">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="mb-6 sm:mb-8">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white rounded-full flex items-center justify-center mb-5 sm:mb-6 ring-8 ring-gold-400/20">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <p className="eyebrow text-gold-300 mb-3">Service Recovery</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-3">
            We&apos;re Sorry
          </h2>
          <p className="text-sand-200 text-base sm:text-lg">
            We sincerely apologize for your experience.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-[1.5rem] sm:rounded-[1.75rem] shadow-[0_24px_80px_rgba(15,13,12,0.22)] p-5 sm:p-8 mb-6 sm:mb-8 border border-gold-100">
          <p className="text-navy-700 mb-4 leading-7">
            Your feedback has been noted and escalated to our management team. We take this very seriously.
          </p>
          <div className="bg-sand-100 rounded-2xl p-4">
            <p className="text-sm text-navy-700 font-medium leading-6">
              A manager will personally follow up to ensure we improve. Thank you for helping us serve you better.
            </p>
            {result.requires_escalation && (
              <p className="text-xs text-merlot-700 mt-2">
                This has been escalated automatically for priority recovery.
              </p>
            )}
          </div>
          {result.case_display_id && (
            <p className="mt-4 text-sm text-navy-500">
              Reference: <span className="font-mono font-medium">{result.case_display_id}</span>
            </p>
          )}
        </div>

        <div className="space-y-3">
          {result.case_display_id && (
            <button onClick={onViewRequests} className="w-full btn-primary">
              Track My Request
            </button>
          )}
          <button
            onClick={onBack}
            className="w-full px-6 py-3 border border-white/20 text-white rounded-full font-semibold hover:bg-white/10 transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
