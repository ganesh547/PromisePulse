function getApiBase() {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return 'http://localhost:8000';
}

const API_BASE = getApiBase();

async function fetchApi(path: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'An error occurred' }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// Guest APIs
export const guestApi = {
  getContext: (roomToken: string) => fetchApi(`/guest/context/${roomToken}`),

  submitMessage: (roomToken: string, messageText: string) =>
    fetchApi('/guest/messages', {
      method: 'POST',
      body: JSON.stringify({ room_token: roomToken, message_text: messageText }),
    }),

  getActiveCases: (checkinId: string) =>
    fetchApi(`/guest/cases/active?checkin_id=${checkinId}`),

  getCaseDetail: (caseId: string) => fetchApi(`/guest/cases/${caseId}`),

  submitClosureFeedback: (caseId: string, reactionType: string, comment?: string) =>
    fetchApi(`/guest/cases/${caseId}/closure-feedback`, {
      method: 'POST',
      body: JSON.stringify({ reaction_type: reactionType, comment }),
    }),
};

// Management APIs
export const managementApi = {
  listCases: (params?: { status?: string; team?: string; severity?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.team) searchParams.set('team', params.team);
    if (params?.severity) searchParams.set('severity', params.severity);
    const qs = searchParams.toString();
    return fetchApi(`/management/cases${qs ? `?${qs}` : ''}`);
  },

  getCaseDetail: (caseId: string) => fetchApi(`/management/cases/${caseId}`),

  assignTeam: (caseId: string, team: string, note?: string) =>
    fetchApi(`/management/cases/${caseId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ team, note }),
    }),

  updateStatus: (caseId: string, status: string, note?: string) =>
    fetchApi(`/management/cases/${caseId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),

  escalate: (caseId: string, reason: string, escalateTo?: string) =>
    fetchApi(`/management/cases/${caseId}/escalate`, {
      method: 'PATCH',
      body: JSON.stringify({ reason, escalate_to: escalateTo || 'Duty Manager' }),
    }),

  resolve: (caseId: string, resolutionNote?: string) =>
    fetchApi(`/management/cases/${caseId}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ resolution_note: resolutionNote }),
    }),
};

// Analytics APIs
export const analyticsApi = {
  getOverview: () => fetchApi('/management/analytics/overview'),
  getTrends: () => fetchApi('/management/analytics/trends'),
  getCategories: () => fetchApi('/management/analytics/categories'),
};

// Front Desk APIs
export const frontdeskApi = {
  validateCheckout: (checkinId: string) =>
    fetchApi(`/frontdesk/checkout-validation/${checkinId}`),

  completeCheckout: (checkinId: string) =>
    fetchApi(`/frontdesk/checkout/${checkinId}/complete`, { method: 'POST' }),
};
