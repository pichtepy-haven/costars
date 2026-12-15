import { feedbackUrl } from './config.js'

/**
 * Sending the attendee feedback form to the Apps Script (apps-script/Feedback.gs).
 * POST with a text/plain body: a “simple” request, so the browser needs no CORS
 * preflight (the same way the ticket pages talk to the bot).
 */
export class FeedbackError extends Error {
  constructor(kind) {
    super(kind)
    this.kind = kind // 'closed' | 'network' | 'timeout' | 'server' | 'missing'
  }
}

export const newResponseId = () => {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID()
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export async function sendFeedback(payload, { timeoutMs = 25000 } = {}) {
  const url = feedbackUrl()
  if (!url) throw new FeedbackError('closed')
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'feedback', ...payload }),
      redirect: 'follow',
      signal: ctrl ? ctrl.signal : undefined,
    })
    if (!res.ok) throw new FeedbackError('server')
    let data
    try {
      data = JSON.parse(await res.text())
    } catch {
      throw new FeedbackError('server')
    }
    if (!data || data.ok !== true) throw new FeedbackError(data?.error === 'missing' ? 'missing' : 'server')
    return data
  } catch (err) {
    if (err instanceof FeedbackError) throw err
    if (err && err.name === 'AbortError') throw new FeedbackError('timeout')
    throw new FeedbackError('network')
  } finally {
    if (timer) clearTimeout(timer)
  }
}

const SENT_KEY = 'costars-feedback-sent'
export const markSent = () => {
  try {
    window.localStorage.setItem(SENT_KEY, new Date().toISOString())
  } catch {
    /* ignore */
  }
}
export const wasSent = () => {
  try {
    return !!window.localStorage.getItem(SENT_KEY)
  } catch {
    return false
  }
}
export const forgetSent = () => {
  try {
    window.localStorage.removeItem(SENT_KEY)
  } catch {
    /* ignore */
  }
}
