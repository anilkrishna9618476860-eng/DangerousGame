export const STARTING_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScrEP3W9lz4iZNB6H2AWMre3ozWRMXtiMFoY8O4YGeIZu3A8A/viewform';

export const LOCKED_REGISTRATION_MESSAGE =
  'Please complete and submit the registration form to access the game.';

const SESSION_STORAGE_KEY = 'gb_registration_session_v1';
const CLIENT_SESSION_ID_KEY = 'gb_registration_client_id_v1';
const VERIFY_TIMEOUT_MS = 15000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let memoryClientSessionId = '';

export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function normalizeRollNumber(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function getVerifyEndpoint() {
  const raw = String(import.meta.env.VITE_PARTICIPANT_VERIFY_URL ?? '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return '';
}

function generateUniqueId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `GB-${crypto.randomUUID()}`;
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `GB-${hex}`;
  }
  return `GB-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateClientSessionId() {
  try {
    const existing = sessionStorage.getItem(CLIENT_SESSION_ID_KEY);
    if (existing && existing.trim()) {
      memoryClientSessionId = existing.trim();
      return memoryClientSessionId;
    }
    const created = generateUniqueId();
    sessionStorage.setItem(CLIENT_SESSION_ID_KEY, created);
    memoryClientSessionId = created;
    return created;
  } catch {
    if (!memoryClientSessionId) {
      memoryClientSessionId = generateUniqueId();
    }
    return memoryClientSessionId;
  }
}

export function readStoredRegistrationSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.email === 'string' &&
      typeof parsed.rollNumber === 'string' &&
      typeof parsed.verificationToken === 'string' &&
      typeof parsed.clientSessionId === 'string' &&
      parsed.email.trim() &&
      parsed.rollNumber.trim() &&
      parsed.verificationToken.trim() &&
      parsed.clientSessionId.trim()
    ) {
      return {
        email: normalizeEmail(parsed.email),
        rollNumber: normalizeRollNumber(parsed.rollNumber),
        verificationToken: parsed.verificationToken.trim(),
        clientSessionId: parsed.clientSessionId.trim(),
      };
    }
  } catch {
    // Ignore storage/parse errors
  }
  return null;
}

export function saveRegistrationSession(session) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors; in-memory React state still holds the verified session for this view
  }
}

export function clearRegistrationSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function requestBackendVerification(queryParams) {
  const endpoint = getVerifyEndpoint();
  if (!endpoint) {
    return {
      verified: false,
      reason: 'service_not_configured',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail: 'Verification service is not configured. Please contact the event organizer.',
    };
  }

  let requestUrl;
  try {
    requestUrl = new URL(endpoint);
  } catch {
    return {
      verified: false,
      reason: 'service_not_configured',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail: 'Verification service URL is invalid. Please contact the event organizer.',
    };
  }

  Object.entries(queryParams).forEach(([key, value]) => {
    requestUrl.searchParams.set(key, String(value ?? ''));
  });
  requestUrl.searchParams.set('_ts', String(Date.now()));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);

  try {
    const response = await fetch(requestUrl.toString(), {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        verified: false,
        reason: 'service_unavailable',
        message: LOCKED_REGISTRATION_MESSAGE,
        detail: `Verification service returned HTTP ${response.status}. Please try again.`,
      };
    }

    let data;
    try {
      data = await response.json();
    } catch {
      return {
        verified: false,
        reason: 'invalid_response',
        message: LOCKED_REGISTRATION_MESSAGE,
        detail: 'Verification service returned an invalid response. Please try again.',
      };
    }

    if (!data || data.verified !== true) {
      return {
        verified: false,
        reason: data?.reason || 'not_verified',
        message: LOCKED_REGISTRATION_MESSAGE,
        detail:
          data?.reason === 'form_not_bound' ||
          data?.reason === 'server_error' ||
          data?.reason === 'sheet_missing' ||
          data?.reason === 'columns_missing'
            ? data?.message || 'Verification service is currently unavailable.'
            : 'No submitted registration matching this Email and Roll Number was found yet. Submit the form above and try again.',
      };
    }

    return {
      verified: true,
      data,
    };
  } catch (err) {
    const isTimeout = err && err.name === 'AbortError';
    return {
      verified: false,
      reason: isTimeout ? 'timeout' : 'service_unavailable',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail: isTimeout
        ? 'Verification timed out. Please check your connection and try again.'
        : 'Verification service is unavailable right now. Please try again shortly.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function verifyParticipantSubmission({ email, rollNumber }) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedRoll = normalizeRollNumber(rollNumber);

  if (!normalizedEmail || !normalizedRoll) {
    clearRegistrationSession();
    return {
      verified: false,
      reason: 'missing_fields',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail: 'Enter the exact Email and Roll Number you submitted in the form above.',
    };
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    clearRegistrationSession();
    return {
      verified: false,
      reason: 'invalid_email',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail: 'Please enter a valid Email address matching your form submission.',
    };
  }

  const clientSessionId = getOrCreateClientSessionId();
  const result = await requestBackendVerification({
    action: 'verify',
    email: normalizedEmail,
    rollNumber: normalizedRoll,
    clientSessionId,
  });

  if (
    !result.verified ||
    typeof result.data?.verificationToken !== 'string' ||
    !result.data.verificationToken.trim()
  ) {
    clearRegistrationSession();
    return {
      verified: false,
      reason: result.reason || 'not_verified',
      message: LOCKED_REGISTRATION_MESSAGE,
      detail:
        result.detail ||
        'Verification failed. Make sure you submitted the form and try again.',
    };
  }

  const session = {
    email: normalizedEmail,
    rollNumber: normalizedRoll,
    verificationToken: result.data.verificationToken.trim(),
    clientSessionId,
  };
  saveRegistrationSession(session);

  return {
    verified: true,
    session,
  };
}

export async function verifyStoredRegistrationSession() {
  const stored = readStoredRegistrationSession();
  if (!stored) {
    return {
      verified: false,
      hasStoredSession: false,
      message: LOCKED_REGISTRATION_MESSAGE,
    };
  }

  const currentClientId = getOrCreateClientSessionId();
  if (stored.clientSessionId !== currentClientId) {
    clearRegistrationSession();
    return {
      verified: false,
      hasStoredSession: true,
      reason: 'session_mismatch',
      message: LOCKED_REGISTRATION_MESSAGE,
    };
  }

  const result = await requestBackendVerification({
    action: 'verifyToken',
    email: stored.email,
    rollNumber: stored.rollNumber,
    clientSessionId: stored.clientSessionId,
    verificationToken: stored.verificationToken,
  });

  if (!result.verified) {
    clearRegistrationSession();
    return {
      verified: false,
      hasStoredSession: true,
      reason: result.reason || 'invalid_token',
      message: result.message || LOCKED_REGISTRATION_MESSAGE,
      detail: result.detail,
    };
  }

  return {
    verified: true,
    hasStoredSession: true,
    session: stored,
  };
}
