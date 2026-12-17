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

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = normalizeText(params.action || 'verify');
  var email = normalizeEmail(params.email || '');
  var rollNumber = normalizeText(params.rollNumber || '');
  var clientSessionId = String(params.clientSessionId || '').trim();
  var verificationToken = String(params.verificationToken || '').trim();

  try {
    if (action === 'verifyToken') {
      return jsonResponse(verifySessionToken(verificationToken, email, rollNumber, clientSessionId));
    }

    return jsonResponse(verifySubmission(email, rollNumber, clientSessionId));
  } catch (err) {
    return jsonResponse({
      verified: false,
      reason: 'server_error',
      message: 'Verification service encountered an error. Please try again.',
    });
  }
}

function verifySubmission(email, rollNumber, clientSessionId) {
  if (!email || !rollNumber || !clientSessionId) {
    return {
      verified: false,
      reason: 'missing_credentials',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var match = findMatchingSubmission(email, rollNumber, clientSessionId);
  if (match.error) {
    return {
      verified: false,
      reason: match.error,
      message: match.message,
    };
  }

  if (!match.found) {
    return {
      verified: false,
      reason: 'not_found',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var token = createSignedToken({
    email: email,
    rollNumber: rollNumber,
    responseId: match.responseId,
    clientSessionId: clientSessionId,
  });

  return {
    verified: true,
    verificationToken: token,
    email: email,
    rollNumber: rollNumber,
    submittedAt: match.submittedAt,
  };
}

function verifySessionToken(token, email, rollNumber, clientSessionId) {
  if (!token || !email || !rollNumber || !clientSessionId) {
    return {
      verified: false,
      reason: 'missing_token',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var parts = token.split('.');
  if (parts.length !== 2) {
    return {
      verified: false,
      reason: 'invalid_token',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var payloadB64 = parts[0];
  var providedSig = parts[1];
  var expectedSig = signString(payloadB64);

  if (!constantTimeEquals(providedSig, expectedSig)) {
    return {
      verified: false,
      reason: 'invalid_signature',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var payloadJson = Utilities.newBlob(Utilities.base64DecodeWebSafe(payloadB64)).getDataAsString('UTF-8');
  var payload = JSON.parse(payloadJson);

  if (!payload || !payload.exp || Date.now() > Number(payload.exp)) {
    return {
      verified: false,
      reason: 'expired_token',
      message: 'Your verification session has expired. Please verify your submission again.',
    };
  }

  if (
    normalizeEmail(payload.email) !== email ||
    normalizeText(payload.rollNumber) !== rollNumber ||
    String(payload.clientSessionId || '') !== clientSessionId
  ) {
    return {
      verified: false,
      reason: 'session_mismatch',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  var match = findMatchingSubmission(email, rollNumber, clientSessionId, payload.responseId);
  if (match.error) {
    return {
      verified: false,
      reason: match.error,
      message: match.message,
    };
  }

  if (!match.found) {
    return {
      verified: false,
      reason: 'submission_removed',
      message: 'Please complete and submit the registration form to access the game.',
    };
  }

  return {
    verified: true,
    email: email,
    rollNumber: rollNumber,
  };
}

function findMatchingSubmission(email, rollNumber, clientSessionId, expectedResponseId) {
  var form = null;
  try {
    form = FORM_ID ? FormApp.openById(FORM_ID) : FormApp.getActiveForm();
  } catch (e) {
    form = null;
  }

  if (form) {
    return findMatchInForm(form, email, rollNumber, clientSessionId, expectedResponseId);
  }

  var spreadsheet = null;
  try {
    spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    spreadsheet = null;
  }

  if (spreadsheet) {
    return findMatchInSpreadsheet(spreadsheet, email, rollNumber, clientSessionId, expectedResponseId);
  }

  return {
    found: false,
    error: 'form_not_bound',
    message: 'Verification service is not connected to the registration form.',
  };
}

function findMatchInForm(form, email, rollNumber, clientSessionId, expectedResponseId) {
  var items = form.getItems();
  var formHasTokenField = false;
  for (var k = 0; k < items.length; k++) {
    var itemTitle = normalizeText(items[k].getTitle());
    if (itemTitle.indexOf('token') !== -1 || itemTitle.indexOf('registration code') !== -1) {
      formHasTokenField = true;
      break;
    }
  }

  var responses = form.getResponses();
  for (var i = responses.length - 1; i >= 0; i--) {
    var response = responses[i];
    var responseId = response.getId();

    if (expectedResponseId && responseId !== expectedResponseId) {
      continue;
    }

    var emailMatched = normalizeEmail(response.getRespondentEmail()) === email;
    var rollMatched = false;
    var tokenMatched = false;

    var itemResponses = response.getItemResponses();
    for (var j = 0; j < itemResponses.length; j++) {
      var ir = itemResponses[j];
      var title = normalizeText(ir.getItem().getTitle());
      var rawAnswer = ir.getResponse();
      if (rawAnswer === null || rawAnswer === undefined || Array.isArray(rawAnswer)) continue;
      var rawAnswerStr = String(rawAnswer);

      var answerNorm = normalizeText(rawAnswerStr);
      var answerEmail = normalizeEmail(rawAnswerStr);

      if (title.indexOf('email') !== -1 || title.indexOf('mail') !== -1) {
        if (answerEmail === email) {
          emailMatched = true;
        }
      } else if (title.indexOf('roll') !== -1) {
        if (answerNorm === rollNumber) {
          rollMatched = true;
        }
      } else if (title.indexOf('token') !== -1 || title.indexOf('registration code') !== -1) {
        if (rawAnswerStr.trim() === clientSessionId) {
          tokenMatched = true;
        }
      }
    }

    if (emailMatched && rollMatched && (!formHasTokenField || tokenMatched)) {
      return {
        found: true,
        responseId: responseId,
        submittedAt: response.getTimestamp() ? response.getTimestamp().toISOString() : '',
      };
    }
  }

  return { found: false };
}

function findMatchInSpreadsheet(spreadsheet, email, rollNumber, clientSessionId, expectedResponseId) {
  var sheet = spreadsheet.getSheets()[0];
  if (!sheet) {
    return {
      found: false,
      error: 'sheet_missing',
      message: 'Verification response sheet is missing.',
    };
  }

  var values = sheet.getDataRange().getValues();
  if (!values || values.length < 2) {
    return { found: false };
  }

  var headers = values[0];
  var emailCols = [];
  var rollCols = [];
  var tokenCols = [];
  var timestampCol = 0;

  for (var c = 0; c < headers.length; c++) {
    var h = normalizeText(headers[c]);
    if (h.indexOf('timestamp') !== -1) {
      timestampCol = c;
    } else if (h.indexOf('email') !== -1 || h.indexOf('mail') !== -1) {
      emailCols.push(c);
    } else if (h.indexOf('roll') !== -1) {
      rollCols.push(c);
    } else if (h.indexOf('token') !== -1 || h.indexOf('registration code') !== -1) {
      tokenCols.push(c);
    }
  }

  if (emailCols.length === 0 || rollCols.length === 0) {
    return {
      found: false,
      error: 'columns_missing',
      message: 'Response sheet is missing Email or Roll Number columns.',
    };
  }

  for (var r = values.length - 1; r >= 1; r--) {
    var rowId = 'row-' + (r + 1);
    if (expectedResponseId && rowId !== expectedResponseId) {
      continue;
    }

    var row = values[r];
    var emailMatched = false;
    for (var ec = 0; ec < emailCols.length; ec++) {
      if (normalizeEmail(row[emailCols[ec]]) === email) {
        emailMatched = true;
        break;
      }
    }

    var rollMatched = false;
    for (var rc = 0; rc < rollCols.length; rc++) {
      if (normalizeText(row[rollCols[rc]]) === rollNumber) {
        rollMatched = true;
        break;
      }
    }

    var tokenMatched = tokenCols.length === 0;
    if (!tokenMatched) {
      for (var tc = 0; tc < tokenCols.length; tc++) {
        if (String(row[tokenCols[tc]] || '').trim() === clientSessionId) {
          tokenMatched = true;
          break;
        }
      }
    }

    if (emailMatched && rollMatched && tokenMatched) {
      var ts = row[timestampCol];
      return {
        found: true,
        responseId: rowId,
        submittedAt: ts instanceof Date ? ts.toISOString() : String(ts || ''),
      };
    }
  }

  return { found: false };
}

function createSignedToken(data) {
  var now = Date.now();
  var payload = {
    email: data.email,
    rollNumber: data.rollNumber,
    responseId: data.responseId,
    clientSessionId: data.clientSessionId,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  var payloadB64 = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify(payload)).getBytes()).replace(/=+$/, '');
  var sig = signString(payloadB64);
  return payloadB64 + '.' + sig;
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

function normalizeEmail(value) {
  return (value === null || value === undefined ? '' : String(value)).trim().toLowerCase();
}

function normalizeText(value) {
  return (value === null || value === undefined ? '' : String(value)).trim().replace(/\s+/g, ' ').toLowerCase();
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
