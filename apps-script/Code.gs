/**
 * Virtual Street Audit → Google Sheets logger
 *
 * Paste this into the Apps Script editor of your Google Sheet
 * (Extensions → Apps Script), then deploy it as a web app.
 * See the README for step-by-step setup.
 *
 * Each audit module gets its own tab. Column headers are added
 * automatically. Editing an observation in the tool updates its row.
 */

// Leave blank if this script was opened from the Sheet (Extensions → Apps Script).
// Otherwise paste the Sheet's ID (the long code in its web address).
const SHEET_ID = '';

// The tool sends observations here.
function doPost(e) {
  return handle_(e && e.postData ? e.postData.contents : '');
}

// Opening the web app address in a browser shows a "running" message.
// Also accepts ?data=... from older versions of the tool.
function doGet(e) {
  if (e && e.parameter && e.parameter.data) return handle_(e.parameter.data);
  return json_({ ok: true, message: 'Virtual Street Audit logger is running.' });
}

function handle_(raw) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // many students may save at once
  try {
    const obs = JSON.parse(raw);
    if (!obs || typeof obs !== 'object') throw new Error('No observation data');

    const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    const tabName = String(obs.module || 'observations').replace(/[\[\]*?:\/\\]/g, '-').slice(0, 90);
    const sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);

    // Headers: keep existing columns, add any new fields at the end.
    let headers = sheet.getLastColumn() > 0
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String)
      : [];
    const missing = Object.keys(obs).filter(k => headers.indexOf(k) === -1);
    if (missing.length) {
      headers = headers.concat(missing);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }

    // The id is stored as text so it's matched exactly on later edits.
    const row = headers.map(h => h === 'id' ? "'" + obs.id : cell_(obs[h]));

    // Update the row with the same id if it exists, otherwise add a new row.
    let target = 0;
    const idCol = headers.indexOf('id') + 1;
    if (idCol && obs.id && sheet.getLastRow() > 1) {
      const ids = sheet.getRange(2, idCol, sheet.getLastRow() - 1, 1).getDisplayValues();
      const i = ids.findIndex(r => r[0] === String(obs.id));
      if (i >= 0) target = i + 2;
    }
    if (target) sheet.getRange(target, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);

    return json_({ ok: true, tab: tabName, updated: !!target });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Stops notes starting with "=" (or + or @) from being run as formulas.
function cell_(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'string' && /^[=+@]/.test(v)) return "'" + v;
  return v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
