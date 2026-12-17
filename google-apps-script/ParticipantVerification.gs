/**
 * Google Apps Script — Strict Participant Registration Verification
 *
 * Starting Google Form:
 * https://docs.google.com/forms/d/e/1FAIpQLScrEP3W9lz4iZNB6H2AWMre3ozWRMXtiMFoY8O4YGeIZu3A8A/viewform
 *
 * Setup:
 * 1. Open the Participant Google Form in Edit mode (or its linked Response Google Sheet).
 * 2. Open Extensions / three dots (⋮) -> Apps Script.
 * 3. Paste this entire file into Code.gs and save.
 *    (Optional: if deploying as a standalone script, set FORM_ID below to the Form's Edit ID.)
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize the script when prompted and copy the Web app URL (/exec).
 * 6. Set it in your .env file as:
 *    VITE_PARTICIPANT_VERIFY_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
 */

var FORM_ID = ''; // Optional: set Form Edit ID if not bound directly to the Form or Response Sheet
var TOKEN_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
var CLAIM_TTL_SECONDS = 6 * 60 * 60; // 6 hours
var TIMESTAMP_SKEW_MS = 1000; // 1s allowance for Google Form timestamp second-rounding

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = String(params.action || 'verifySession').trim();
  var clientSessionId = String(params.clientSessionId || '').trim();
  var sessionChallenge = String(params.sessionChallenge || '').trim();
  var verificationToken = String(params.verificationToken || '').trim();

  try {
    if (action === 'initSession') {
      return jsonResponse(initSession(clientSessionId));
    }

    if (action === 'verifyToken') {
      return jsonResponse(verifySessionToken(verificationToken, clientSessionId));
    }

    return jsonResponse(verifySessionSubmission(clientSessionId, sessionChallenge));
  } catch (err) {
    return jsonResponse({
      verified: false,
      reason: 'server_error',
    });
  }
}

function initSession(clientSessionId) {
  if (!clientSessionId) {
    return {
      ok: false,
      reason: 'missing_session',
    };
  }

  var now = Date.now();
  var challenge = createSignedToken({
    type: 'challenge',
    clientSessionId: clientSessionId,
    openedAt: now,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  });

  return {
    ok: true,
    sessionChallenge: challenge,
  };
}

function verifySessionSubmission(clientSessionId, sessionChallenge) {
  if (!clientSessionId || !sessionChallenge) {
    return {
      verified: false,
      reason: 'missing_challenge',
    };
  }

  var challengePayload = parseAndVerifyToken(sessionChallenge);
  if (
    !challengePayload ||
    challengePayload.type !== 'challenge' ||
    String(challengePayload.clientSessionId || '') !== clientSessionId ||
    !challengePayload.openedAt
  ) {
    return {
      verified: false,
      reason: 'invalid_challenge',
    };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var match = findUnclaimedSubmissionSince(
      Number(challengePayload.openedAt) - TIMESTAMP_SKEW_MS,
      clientSessionId
    );

    if (match.error) {
      return {
        verified: false,
        reason: match.error,
      };
    }

    if (!match.found) {
      return {
        verified: false,
        reason: 'not_submitted',
      };
    }

    var cache = CacheService.getScriptCache();
    cache.put('claim_' + match.responseId, clientSessionId, CLAIM_TTL_SECONDS);

    var now = Date.now();
    var verificationToken = createSignedToken({
      type: 'verified',
      responseId: match.responseId,
      clientSessionId: clientSessionId,
      iat: now,
      exp: now + TOKEN_TTL_MS,
    });

    return {
      verified: true,
      verificationToken: verificationToken,
      submittedAt: match.submittedAt,
    };
  } finally {
    lock.releaseLock();
  }
}

function verifySessionToken(verificationToken, clientSessionId) {
  if (!verificationToken || !clientSessionId) {
    return {
      verified: false,
      reason: 'missing_token',
    };
  }

  var payload = parseAndVerifyToken(verificationToken);
  if (
    !payload ||
    payload.type !== 'verified' ||
    String(payload.clientSessionId || '') !== clientSessionId ||
    !payload.responseId
  ) {
    return {
      verified: false,
      reason: 'invalid_token',
    };
  }

  var exists = doesResponseExist(String(payload.responseId));
  if (!exists) {
    return {
      verified: false,
      reason: 'submission_removed',
    };
  }

  return {
    verified: true,
  };
}

function getTargetSource() {
  var form = null;
  try {
    form = FORM_ID ? FormApp.openById(FORM_ID) : FormApp.getActiveForm();
  } catch (e) {
    form = null;
  }
  if (form) {
    return { kind: 'form', source: form };
  }

  var spreadsheet = null;
  try {
    spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    spreadsheet = null;
  }
  if (spreadsheet) {
    return { kind: 'sheet', source: spreadsheet };
  }

  return null;
}

function findUnclaimedSubmissionSince(minTimestampMs, clientSessionId) {
  var target = getTargetSource();
  if (!target) {
    return { found: false, error: 'form_not_bound' };
  }

  var cache = CacheService.getScriptCache();

  if (target.kind === 'form') {
    var responses = target.source.getResponses();
    for (var i = responses.length - 1; i >= 0; i--) {
      var response = responses[i];
      var ts = response.getTimestamp();
      if (!ts) continue;

      var submittedMs = ts.getTime();
      if (submittedMs < minTimestampMs) {
        break;
      }

      var responseId = response.getId();
      var claimedBy = cache.get('claim_' + responseId);
      if (claimedBy && claimedBy !== clientSessionId) {
        continue;
      }

      return {
        found: true,
        responseId: responseId,
        submittedAt: ts.toISOString(),
      };
    }
    return { found: false };
  }

  var sheet = target.source.getSheets()[0];
  if (!sheet) {
    return { found: false, error: 'sheet_missing' };
  }

  var values = sheet.getDataRange().getValues();
  if (!values || values.length < 2) {
    return { found: false };
  }

  var headers = values[0];
  var timestampCol = 0;
  for (var c = 0; c < headers.length; c++) {
    if (String(headers[c] || '').trim().toLowerCase().indexOf('timestamp') !== -1) {
      timestampCol = c;
      break;
    }
  }

  for (var r = values.length - 1; r >= 1; r--) {
    var rawTs = values[r][timestampCol];
    var rowMs = rawTs instanceof Date ? rawTs.getTime() : Date.parse(String(rawTs || ''));
    if (isNaN(rowMs) || rowMs < minTimestampMs) {
      continue;
    }

    var rowId = 'row-' + (r + 1);
    var rowClaimedBy = cache.get('claim_' + rowId);
    if (rowClaimedBy && rowClaimedBy !== clientSessionId) {
      continue;
    }

    return {
      found: true,
      responseId: rowId,
      submittedAt: rawTs instanceof Date ? rawTs.toISOString() : String(rawTs || ''),
    };
  }

  return { found: false };
}

function doesResponseExist(responseId) {
  var target = getTargetSource();
  if (!target) return false;

  if (target.kind === 'form') {
    var responses = target.source.getResponses();
    for (var i = responses.length - 1; i >= 0; i--) {
      if (responses[i].getId() === responseId) {
        return true;
      }
    }
    return false;
  }

  var sheet = target.source.getSheets()[0];
  if (!sheet) return false;
  var rowNum = Number(String(responseId).replace('row-', ''));
  return !isNaN(rowNum) && rowNum >= 2 && rowNum <= sheet.getLastRow();
}

function createSignedToken(payload) {
  var payloadB64 = Utilities.base64EncodeWebSafe(
    Utilities.newBlob(JSON.stringify(payload)).getBytes()
  ).replace(/=+$/, '');
  var sig = signString(payloadB64);
  return payloadB64 + '.' + sig;
}

function parseAndVerifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  var parts = token.split('.');
  if (parts.length !== 2) return null;

  var payloadB64 = parts[0];
  var providedSig = parts[1];
  var expectedSig = signString(payloadB64);
  if (!constantTimeEquals(providedSig, expectedSig)) return null;

  var payloadJson = Utilities.newBlob(
    Utilities.base64DecodeWebSafe(payloadB64)
  ).getDataAsString('UTF-8');
  var payload = JSON.parse(payloadJson);

  if (!payload || !payload.exp || Date.now() > Number(payload.exp)) {
    return null;
  }
  return payload;
}

function signString(input) {
  var secret = getOrCreateSecret();
  var sigBytes = Utilities.computeHmacSha256Signature(input, secret);
  return Utilities.base64EncodeWebSafe(sigBytes).replace(/=+$/, '');
}

function getOrCreateSecret() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('VERIFY_SECRET');
  if (secret) {
    return secret;
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    secret = props.getProperty('VERIFY_SECRET');
    if (!secret) {
      secret = Utilities.getUuid() + '-' + Utilities.getUuid();
      props.setProperty('VERIFY_SECRET', secret);
    }
    return secret;
  } finally {
    lock.releaseLock();
  }
}

function constantTimeEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
