/**
 * CoStars – attendee feedback → Google Sheet
 * ---------------------------------------------------------------------------
 * Saves every answer from https://costars-guide.vercel.app/#/feedback as one
 * row in the “Feedback” tab of the sheet this script is attached to
 * (“CoStars Event Guide - Live Content”). The tab is created on the first answer.
 *
 * Set-up (once, by an editor of the sheet):
 *   1. In the sheet: Extensions → Apps Script. Paste this whole file, Save.
 *   2. Deploy → New deployment → type “Web app”.
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      Deploy, allow access, and copy the Web app URL (ends with /exec).
 *   3. Put that URL in src/lib/config.js → FEEDBACK_URL, commit and push.
 *
 * After changing this file: Deploy → Manage deployments → ✏️ → Version: New version
 * → Deploy. The /exec address stays the same.
 *
 * Note: the sheet is shared “Anyone with the link – Viewer” so the guide can read
 * it, which means this tab can be read by anyone who has the link. The form asks
 * for no names or contact details. To keep answers private instead, create a
 * separate (unshared) spreadsheet and put its ID in RESPONSES_SHEET_ID below.
 */

/** Optional: ID of a different spreadsheet to save answers in. Empty = this one. */
const RESPONSES_SHEET_ID = ''
const TAB_NAME = 'Feedback'
/** Time zone for the “Submitted at” column. */
const TIME_ZONE = 'Asia/Phnom_Penh'

/** Rating items (1–5). Their order here is the order of the columns. */
const RATINGS = [
  ['overall', 'Overall experience'],
  ['act1', 'Act I'],
  ['act2', 'Act II'],
  ['organization', 'Organization'],
  ['venue', 'Venue & atmosphere'],
  ['checkin', 'Registration & check-in'],
  ['info', 'Info before the event'],
  ['guide', 'Event guide website'],
]
const SOURCES = ['facebook', 'instagram', 'tiktok', 'telegram', 'friends', 'num', 'other']

const HEADERS = [
  'Submitted at (Cambodia time)',
  ...RATINGS.map(([, label]) => label),
  'Come again (1–5)',
  'Enjoyed most',
  'Could improve',
  'Heard about us',
  'Language',
  'Response ID',
]

function doGet() {
  return json({ ok: true, service: 'costars-feedback' })
}

function doPost(e) {
  let data
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}')
  } catch (err) {
    return json({ ok: false, error: 'invalid' })
  }
  if (data.action && data.action !== 'feedback') return json({ ok: false, error: 'invalid' })

  // Hidden “website” field: people never fill it in, spam bots do. Pretend it worked.
  if (clean(data.website, 200)) return json({ ok: true })

  const ratings = data.ratings || {}
  const score = (v) => {
    const n = Number(v)
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : ''
  }
  const row = RATINGS.map(([key]) => score(ratings[key]))
  const again = score(data.again)
  if (row[0] === '' || again === '') return json({ ok: false, error: 'missing' })

  const sources = (Array.isArray(data.sources) ? data.sources : [])
    .map((s) => String(s))
    .filter((s, i, all) => SOURCES.indexOf(s) >= 0 && all.indexOf(s) === i)

  // A response ID makes a double tap on “Send” harmless: the same ID is saved once.
  const id = clean(data.id, 64).replace(/[^\w-]/g, '')

  const lock = LockService.getScriptLock()
  if (!lock.tryLock(10000)) return json({ ok: false, error: 'busy' })
  try {
    const sheet = feedbackSheet()
    if (id && sheet.getLastRow() > 1) {
      const ids = sheet.getRange(2, HEADERS.length, sheet.getLastRow() - 1, 1).getValues()
      if (ids.some((r) => r[0] === id)) return json({ ok: true, duplicate: true })
    }
    sheet.appendRow([
      Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm'),
      ...row,
      again,
      noFormula(clean(data.enjoyed, 1500)),
      noFormula(clean(data.improve, 1500)),
      heardAbout(sources, clean(data.sourceOther, 120)),
      data.lang === 'km' ? 'km' : 'en',
      id,
    ])
  } finally {
    lock.releaseLock()
  }
  return json({ ok: true })
}

function feedbackSheet() {
  const book = RESPONSES_SHEET_ID ? SpreadsheetApp.openById(RESPONSES_SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet()
  let sheet = book.getSheetByName(TAB_NAME)
  if (!sheet) {
    sheet = book.insertSheet(TAB_NAME)
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold')
    sheet.setFrozenRows(1)
    sheet.setColumnWidths(HEADERS.indexOf('Enjoyed most') + 1, 2, 320)
  }
  return sheet
}

function clean(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max)
}

/** “facebook, other (Poster at AEON)”: what they typed for Other goes in brackets. */
function heardAbout(sources, other) {
  return noFormula(sources.map((s) => (s === 'other' && other ? `other (${other})` : s)).join(', '))
}

/** Text starting with = + - @ would be read as a formula by Sheets. */
function noFormula(s) {
  return /^[=+\-@]/.test(s) ? `'${s}` : s
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}

/** Run once from the editor (▶ Run) to create the tab and check permissions. */
function setUpFeedbackTab() {
  feedbackSheet()
}
