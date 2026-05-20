'use client';

type Props = {
  onBack: () => void;
};

export default function GuestThankYou({ onBack }: Props) {
  return (
    <div className="luxury-shell flex items-center justify-center p-4 py-8 sm:p-6">
      <div className="max-w-md w-full text-center">
        {/* Success Animation */}
        <div className="mb-6 sm:mb-8">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-white rounded-full flex items-center justify-center mb-5 sm:mb-6 ring-8 ring-gold-400/20">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="eyebrow text-gold-300 mb-3">Feedback Received</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-3">
            Thank You!
          </h2>
          <p className="text-sand-200 text-base sm:text-lg">
            Your positive feedback means the world to us.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-[1.5rem] sm:rounded-[1.75rem] shadow-[0_24px_80px_rgba(15,13,12,0.22)] p-5 sm:p-8 mb-6 sm:mb-8 border border-gold-100">
          <div className="w-16 h-16 mx-auto bg-gold-50 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">&#11088;</span>
          </div>
          <h3 className="text-xl font-display font-semibold text-navy-950 mb-2">
            We&apos;re glad you enjoyed your experience!
          </h3>
          <p className="text-navy-600 leading-7">
            Your kind words will be shared with our team. We strive to make every moment at Grand Horizon exceptional.
          </p>
        </div>

        <button
          onClick={onBack}
          className="w-full px-6 py-3 border border-white/20 text-white rounded-full font-semibold hover:bg-white/10 transition-all"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
