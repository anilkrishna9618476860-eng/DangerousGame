export const STARTING_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScrEP3W9lz4iZNB6H2AWMre3ozWRMXtiMFoY8O4YGeIZu3A8A/viewform';

const SESSION_STORAGE_KEY = 'gb_registration_session_v2';
const CLIENT_SESSION_ID_KEY = 'gb_registration_client_id_v2';
const SESSION_CHALLENGE_KEY = 'gb_registration_challenge_v2';
const VERIFY_TIMEOUT_MS = 15000;

let memoryClientSessionId = '';
let memoryChallenge = '';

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

function readStoredChallenge() {
  if (memoryChallenge) return memoryChallenge;
  try {
    const saved = sessionStorage.getItem(SESSION_CHALLENGE_KEY);
    if (saved && saved.trim()) {
      memoryChallenge = saved.trim();
      return memoryChallenge;
    }
  } catch {
    // Ignore storage errors
  }
  return '';
}

function saveChallenge(challenge) {
  memoryChallenge = challenge;
  try {
    sessionStorage.setItem(SESSION_CHALLENGE_KEY, challenge);
  } catch {
    // Ignore storage errors
  }
}

export function readStoredRegistrationSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.verificationToken === 'string' &&
      typeof parsed.clientSessionId === 'string' &&
      parsed.verificationToken.trim() &&
      parsed.clientSessionId.trim()
    ) {
      return {
        verificationToken: parsed.verificationToken.trim(),
        clientSessionId: parsed.clientSessionId.trim(),
      };
    }
  } catch {
    // Ignore storage/parse errors
  }
  return null;
}

function saveRegistrationSession(session) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function clearRegistrationSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function callBackend(queryParams) {
  const endpoint = getVerifyEndpoint();
  if (!endpoint) {
    return { ok: false, reason: 'service_not_configured' };
  }

  let requestUrl;
  try {
    requestUrl = new URL(endpoint);
  } catch {
    return { ok: false, reason: 'service_not_configured' };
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
      return { ok: false, reason: 'service_unavailable' };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      reason: err && err.name === 'AbortError' ? 'timeout' : 'service_unavailable',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function initRegistrationSession() {
  const existing = readStoredChallenge();
  if (existing) {
    return existing;
  }

  const clientSessionId = getOrCreateClientSessionId();
  const res = await callBackend({
    action: 'initSession',
    clientSessionId,
  });

  if (
    res.ok &&
    res.data?.ok === true &&
    typeof res.data.sessionChallenge === 'string' &&
    res.data.sessionChallenge.trim()
  ) {
    const challenge = res.data.sessionChallenge.trim();
    saveChallenge(challenge);
    return challenge;
  }

  return '';
}

export async function verifySessionSubmission() {
  const clientSessionId = getOrCreateClientSessionId();
  let sessionChallenge = readStoredChallenge();

  if (!sessionChallenge) {
    sessionChallenge = await initRegistrationSession();
  }

  if (!sessionChallenge) {
    clearRegistrationSession();
    return { verified: false, reason: 'service_unavailable' };
  }

  const res = await callBackend({
    action: 'verifySession',
    clientSessionId,
    sessionChallenge,
  });

  if (
    !res.ok ||
    !res.data ||
    res.data.verified !== true ||
    typeof res.data.verificationToken !== 'string' ||
    !res.data.verificationToken.trim()
  ) {
    clearRegistrationSession();
    return {
      verified: false,
      reason: res.data?.reason || res.reason || 'not_verified',
    };
  }

  const session = {
    verificationToken: res.data.verificationToken.trim(),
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
    return { verified: false, hasStoredSession: false };
  }

  const currentClientId = getOrCreateClientSessionId();
  if (stored.clientSessionId !== currentClientId) {
    clearRegistrationSession();
    return { verified: false, hasStoredSession: true };
  }

  const res = await callBackend({
    action: 'verifyToken',
    clientSessionId: stored.clientSessionId,
    verificationToken: stored.verificationToken,
  });

  if (!res.ok || !res.data || res.data.verified !== true) {
    clearRegistrationSession();
    return { verified: false, hasStoredSession: true };
  }

  return {
    verified: true,
    hasStoredSession: true,
    session: stored,
  };
}
