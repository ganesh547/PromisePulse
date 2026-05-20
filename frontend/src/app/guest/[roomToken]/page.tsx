'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { guestApi } from '@/lib/api';
import GuestSubmissionForm from '@/components/guest/GuestSubmissionForm';
import GuestAcknowledgement from '@/components/guest/GuestAcknowledgement';
import GuestThankYou from '@/components/guest/GuestThankYou';
import GuestApology from '@/components/guest/GuestApology';
import MyRequests from '@/components/guest/MyRequests';

type GuestContext = {
  guest_name: string;
  room_number: string;
  room_type: string;
  loyalty_tier?: string;
  hotel_name: string;
  checkin_id: string;
  checkin_date: string;
  checkout_date: string;
};

type SubmissionResult = {
  message_id: string;
  case_id: string | null;
  case_display_id: string | null;
  response_type: string;
  message_type: string;
  category: string;
  sentiment: string;
  severity: string;
  summary: string;
  assigned_team: string;
  sla_minutes: number;
  sla_due_at: string | null;
  sla_status: string | null;
  requires_escalation: boolean;
  recovery_suggestions: string[];
  requires_tracking: boolean;
  tasks: { title: string; assigned_team: string; priority: string }[];
};

type ViewState = 'loading' | 'error' | 'form' | 'acknowledgement' | 'thank_you' | 'apology' | 'my_requests';

export default function GuestPage() {
  const params = useParams();
  const roomToken = params.roomToken as string;

  const [view, setView] = useState<ViewState>('loading');
  const [context, setContext] = useState<GuestContext | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [error, setError] = useState<string>('');
  const [hasActiveCases, setHasActiveCases] = useState(false);

  useEffect(() => {
    loadContext();
  }, [roomToken]);

  async function loadContext() {
    try {
      const data = await guestApi.getContext(roomToken);
      setContext(data);
      setView('form');

      // Check for active cases
      const cases = await guestApi.getActiveCases(data.checkin_id);
      setHasActiveCases(cases.length > 0);
    } catch (err: any) {
      setError(err.message || 'Unable to load room context');
      setView('error');
    }
  }

  async function handleSubmit(messageText: string) {
    try {
      const data = await guestApi.submitMessage(roomToken, messageText);
      setResult(data);

      if (data.response_type === 'thank_you') {
        setView('thank_you');
      } else if (data.response_type === 'apology') {
        setView('apology');
      } else {
        setView('acknowledgement');
      }

      // Refresh active cases
      if (context) {
        const cases = await guestApi.getActiveCases(context.checkin_id);
        setHasActiveCases(cases.length > 0);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit message');
    }
  }

  function handleBackToForm() {
    setView('form');
    setResult(null);
    setError('');
  }

  if (view === 'loading') {
    return (
      <div className="luxury-shell flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white">Loading your room...</p>
        </div>
      </div>
    );
  }

  if (view === 'error') {
    return (
      <div className="luxury-shell flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="w-16 h-16 bg-merlot-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-merlot-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-navy-950 mb-2">Unable to Connect</h2>
          <p className="text-navy-600">{error}</p>
        </div>
      </div>
    );
  }

  if (view === 'my_requests' && context) {
    return (
      <MyRequests
        checkinId={context.checkin_id}
        guestName={context.guest_name}
        onBack={handleBackToForm}
      />
    );
  }

  if (view === 'thank_you') {
    return <GuestThankYou onBack={handleBackToForm} />;
  }

  if (view === 'apology' && result) {
    return (
      <GuestApology
        result={result}
        onBack={handleBackToForm}
        onViewRequests={() => setView('my_requests')}
      />
    );
  }

  if (view === 'acknowledgement' && result) {
    return (
      <GuestAcknowledgement
        result={result}
        guestName={context?.guest_name}
        onBack={handleBackToForm}
        onViewRequests={() => setView('my_requests')}
      />
    );
  }

  return (
    <GuestSubmissionForm
      context={context!}
      onSubmit={handleSubmit}
      onViewRequests={() => setView('my_requests')}
      hasActiveCases={hasActiveCases}
      error={error}
    />
  );
}
