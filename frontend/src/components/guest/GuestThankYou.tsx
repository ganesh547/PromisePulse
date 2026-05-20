'use client';

type Props = {
  onBack: () => void;
};

export default function GuestThankYou({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Success Animation */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-display font-bold text-white mb-3">
            Thank You!
          </h2>
          <p className="text-navy-200 text-lg">
            Your positive feedback means the world to us.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="w-16 h-16 mx-auto bg-gold-50 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">&#11088;</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            We&apos;re glad you enjoyed your experience!
          </h3>
          <p className="text-gray-600">
            Your kind words will be shared with our team. We strive to make every moment at Grand Horizon exceptional.
          </p>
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
