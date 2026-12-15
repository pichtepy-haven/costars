/**
 * Show dashed “To supply: …” labels for content that hasn't been provided yet.
 * On by default in development (npm run dev) and off on the live site, where
 * missing optional content is simply hidden.
 * To preview placeholders on a deployed copy (e.g. a Vercel preview), set the
 * environment variable VITE_SHOW_PLACEHOLDERS=true for that deployment.
 */
export const SHOW_PLACEHOLDERS =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_PLACEHOLDERS === 'true'

/** Agenda item that is open when the guide first loads (unless an item is live). */
export const DEFAULT_EXPANDED_ID = 'welcome'

/**
 * Google Sheet the guide reads its text from (see src/lib/sheetContent.js).
 * The ID is the long code in the sheet's address:
 *   https://docs.google.com/spreadsheets/d/<THIS PART>/edit
 * Sheet: “CoStars Event Guide - Live Content” (Google Drive of chensovann@gmail.com).
 * It must be shared as “Anyone with the link – Viewer” for the guide to read it.
 * (The earlier copy, 1I2r3_1y2eZtx3FM-kw-_2IcoXnlMXibo6SOTXR8VYXU in the Drive of
 * pichtepynov@gmail.com, is no longer read by the guide.)
 * Set VITE_CONTENT_SHEET_ID to an empty value to use only src/data.js.
 */
export const CONTENT_SHEET_ID =
  import.meta.env.VITE_CONTENT_SHEET_ID ?? '1iXSGmXxZdXDcYaavDiHRS2OvC4eK8MMv2i5aM4cxuH8'

/**
 * Where the feedback form (#/feedback) sends its answers: the Web app URL of the
 * Apps Script in apps-script/Feedback.gs (ends with /exec). Answers are saved in
 * the “Feedback” tab of the content sheet above.
 * Apps Script project “CoStars Feedback” (Extensions → Apps Script in the sheet).
 * If it is empty the form shows “The feedback form isn't open yet”.
 * VITE_FEEDBACK_URL overrides it; on localhost, ?api=<address> does too (for tests).
 */
export const FEEDBACK_URL =
  import.meta.env.VITE_FEEDBACK_URL ??
  'https://script.google.com/macros/s/AKfycbxQ8ceLbzRxGnGsoBYNdoPokMh5aN5ODNf8WOQEa4F7Rc8TOkCyq7IwZ9S1_cXn_jImjg/exec'

export const feedbackUrl = () => {
  if (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    const override = new URLSearchParams(location.search).get('api')
    if (override) return override
  }
  return FEEDBACK_URL
}
