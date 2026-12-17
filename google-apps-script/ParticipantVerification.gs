/**
 * Google Apps Script — Participant Registration Verification
 *
 * Setup:
 * 1. Open your Participant Google Form:
 *    https://docs.google.com/forms/d/1LDK1Zk-lkYK4_gMmjLO80-BAJWJhJWXHp-vHGA_q_vw/edit
 * 2. Click the three dots (⋮) -> Script editor.
 * 3. Paste this entire file into Code.gs and save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web app URL and set it in your .env file as:
 *    VITE_PARTICIPANT_VERIFY_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
 */

function doGet(e) {
  var email = (e && e.parameter && e.parameter.email) ? String(e.parameter.email).trim().toLowerCase() : '';
  var verified = false;

  if (email) {
    var form = FormApp.getActiveForm();
    var responses = form.getResponses();

    for (var i = responses.length - 1; i >= 0; i--) {
      var response = responses[i];
      var respondentEmail = response.getRespondentEmail();
      if (respondentEmail && respondentEmail.trim().toLowerCase() === email) {
        verified = true;
        break;
      }

      var itemResponses = response.getItemResponses();
      for (var j = 0; j < itemResponses.length; j++) {
        var answer = itemResponses[j].getResponse();
        if (typeof answer === 'string' && answer.trim().toLowerCase() === email) {
          verified = true;
          break;
        }
      }
      if (verified) break;
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({ verified: verified }))
    .setMimeType(ContentService.MimeType.JSON);
}
