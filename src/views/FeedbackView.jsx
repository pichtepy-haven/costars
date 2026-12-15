import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock, Send, UserRound } from 'lucide-react'
import { agenda, charity, event } from '../data.js'
import { useT } from '../i18n.jsx'
import { formatDay } from '../lib/time.js'
import { hrefFor } from '../lib/router.js'
import { FeedbackError, forgetSent, markSent, newResponseId, sendFeedback, wasSent } from '../lib/feedback.js'
import { StageLights, pad2 } from '../components/ui.jsx'

const SCALE = [1, 2, 3, 4, 5]
const SOURCES = ['facebook', 'instagram', 'tiktok', 'telegram', 'friends', 'num', 'other']
const MAX_TEXT = 1500

/** One 1–5 rating row: native radio buttons, so arrow keys and screen readers work. */
function RatingRow({ id, label, value, onChange, missing }) {
  const { t } = useT()
  const errId = `${id}-err`
  return (
    <fieldset className={`fb-row ${missing ? 'is-missing' : ''}`} id={`row-${id}`} aria-describedby={missing ? errId : undefined}>
      <legend className="fb-row__label">{label}</legend>
      <div className="fb-scale">
        {SCALE.map((n) => (
          <label key={n} className={`fb-dot ${value === n ? 'on' : ''} ${value && n <= value ? 'filled' : ''}`}>
            <input
              type="radio"
              name={`fb-${id}`}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              aria-label={t('fb_rate_n', { n })}
            />
            <span aria-hidden="true">{n}</span>
          </label>
        ))}
      </div>
      {missing && (
        <p className="fb-row__error" id={errId}>
          {t('fb_choose')}
        </p>
      )}
    </fieldset>
  )
}

function ScaleLegend({ low, high }) {
  return (
    <div className="fb-legend" aria-hidden="true">
      <span>
        <b>1</b> {low}
      </span>
      <span className="fb-legend__line" />
      <span>
        <b>5</b> {high}
      </span>
    </div>
  )
}

function QuestionHead({ n, title, required, hint, id }) {
  const { t } = useT()
  return (
    <div className="fb-q__head">
      <span className="fb-q__num display" aria-hidden="true">
        {pad2(n)}
      </span>
      <div>
        <h2 className="fb-q__title" id={id}>
          <span className="visually-hidden">{n}. </span>
          {title}
        </h2>
        <p className="fb-q__meta">
          <span className={`fb-tag ${required ? 'fb-tag--req' : ''}`}>{required ? t('fb_required') : t('fb_optional')}</span>
          {hint && <span>{hint}</span>}
        </p>
      </div>
    </div>
  )
}

function TextQuestion({ n, id, title, value, onChange }) {
  const { t } = useT()
  return (
    <section className="fb-q glass" aria-labelledby={`${id}-title`}>
      <QuestionHead n={n} id={`${id}-title`} title={title} />
      <div className="fb-text">
        <textarea
          id={id}
          aria-labelledby={`${id}-title`}
          rows={4}
          maxLength={MAX_TEXT}
          placeholder={t('fb_write_hint')}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value.length > MAX_TEXT * 0.8 && (
          <span className="fb-count" aria-live="polite">
            {value.length} / {MAX_TEXT}
          </span>
        )}
      </div>
    </section>
  )
}

function ThankYou({ onAgain }) {
  const { t } = useT()
  const heading = useRef(null)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <section className="fb-hero fb-hero--done hero-bg" aria-labelledby="view-title">
      <StageLights beams={3} />
      <div className="wrap fb-done">
        <span className="fb-done__icon" aria-hidden="true">
          <Check size={34} strokeWidth={2.4} />
        </span>
        <p className="eyebrow eyebrow--gold">{t('fb_eyebrow')}</p>
        <h1 className="display fb-hero__title" id="view-title" tabIndex={-1} ref={heading}>
          {t('fb_thanks_title')}
        </h1>
        <p className="fb-hero__intro">{t('fb_thanks_text')}</p>
        <div className="fb-done__actions">
          <a className="btn btn--cream" href={hrefFor.home()}>
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            {t('back_guide')}
          </a>
        </div>
        <div className="fb-done__donate">
          <p>{t('fb_thanks_donate')}</p>
          <a className="btn btn--gold" href={charity.donateUrl || '/donate'}>
            {t('donate_button')}
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
        <button type="button" className="fb-link" onClick={onAgain}>
          {t('fb_again')}
        </button>
      </div>
      <div className="floor-glow" aria-hidden="true" />
    </section>
  )
}

/** Attendee feedback form, English + Khmer. Answers go to the “Feedback” tab of the Sheet. */
export default function FeedbackView() {
  const { t, loc, act: actLabel, lang } = useT()
  const [done, setDone] = useState(wasSent)
  const [ratings, setRatings] = useState({})
  const [again, setAgain] = useState(0)
  const [enjoyed, setEnjoyed] = useState('')
  const [improve, setImprove] = useState('')
  const [sources, setSources] = useState([])
  const [sourceOther, setSourceOther] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [showErrors, setShowErrors] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | error
  const [errorKind, setErrorKind] = useState('')
  const responseId = useRef(newResponseId())

  const rows = useMemo(() => {
    const acts = agenda.filter((i) => i.type === 'act').slice(0, 3)
    return [
      { key: 'overall', label: t('fb_r_overall') },
      ...acts.map((a, i) => ({ key: `act${i + 1}`, label: `${actLabel(a.act)} · ${loc(a, 'title')}` })),
      { key: 'organization', label: t('fb_r_organization') },
      { key: 'venue', label: t('fb_r_venue') },
      { key: 'checkin', label: t('fb_r_checkin') },
      { key: 'info', label: t('fb_r_info') },
      { key: 'guide', label: t('fb_r_guide') },
    ]
  }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const missing = [...rows.filter((r) => !ratings[r.key]).map((r) => r.key), ...(again ? [] : ['again'])]

  const toggleSource = (s) => setSources((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))

  const reset = () => {
    forgetSent()
    responseId.current = newResponseId()
    setRatings({})
    setAgain(0)
    setEnjoyed('')
    setImprove('')
    setSources([])
    setSourceOther('')
    setShowErrors(false)
    setStatus('idle')
    setDone(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    if (missing.length) {
      setShowErrors(true)
      setStatus('idle')
      const first = document.querySelector(`#row-${missing[0]} input`)
      first?.focus()
      return
    }
    setStatus('sending')
    setErrorKind('')
    try {
      await sendFeedback({
        id: responseId.current,
        lang,
        ratings,
        again,
        enjoyed: enjoyed.trim(),
        improve: improve.trim(),
        sources,
        sourceOther: sources.includes('other') ? sourceOther.trim() : '',
        website,
      })
      markSent()
      setDone(true)
    } catch (err) {
      setErrorKind(err instanceof FeedbackError ? err.kind : 'network')
      setStatus('error')
    }
  }

  if (done) return <ThankYou onAgain={reset} />

  const errorText = {
    closed: t('fb_err_closed'),
    server: t('fb_err_server'),
    missing: t('fb_missing'),
  }[errorKind] || t('fb_err_network')

  return (
    <>
      <section className="fb-hero hero-bg" aria-labelledby="view-title">
        <StageLights beams={3} />
        <div className="wrap fb-hero__inner">
          <p className="eyebrow eyebrow--gold">{t('fb_eyebrow')}</p>
          <h1 className="display fb-hero__title" id="view-title" tabIndex={-1}>
            {t('fb_title')}
          </h1>
          <p className="fb-hero__intro">{t('fb_intro', { day: formatDay(event.date, lang, true) })}</p>
          <p className="fb-hero__meta">
            <span>
              <Clock size={15} strokeWidth={1.8} aria-hidden="true" />
              {t('fb_time')}
            </span>
            <span>
              <UserRound size={15} strokeWidth={1.8} aria-hidden="true" />
              {t('fb_anonymous')}
            </span>
          </p>
        </div>
        <div className="floor-glow" aria-hidden="true" />
      </section>

      <form className="wrap fb-form" onSubmit={onSubmit} noValidate>
        <section className="fb-q glass" aria-labelledby="q1-title">
          <QuestionHead n={1} id="q1-title" title={t('fb_q1')} required />
          <ScaleLegend low={t('fb_sat_low')} high={t('fb_sat_high')} />
          <div className="fb-rows">
            {rows.map((r) => (
              <RatingRow
                key={r.key}
                id={r.key}
                label={r.label}
                value={ratings[r.key] || 0}
                onChange={(n) => setRatings((prev) => ({ ...prev, [r.key]: n }))}
                missing={showErrors && !ratings[r.key]}
              />
            ))}
          </div>
        </section>

        <section className="fb-q glass" aria-labelledby="q2-title">
          <QuestionHead n={2} id="q2-title" title={t('fb_q2')} required />
          <ScaleLegend low={t('fb_like_low')} high={t('fb_like_high')} />
          <div className="fb-rows">
            <RatingRow id="again" label={<span className="visually-hidden">{t('fb_q2')}</span>} value={again} onChange={setAgain} missing={showErrors && !again} />
          </div>
        </section>

        <TextQuestion n={3} id="enjoyed" title={t('fb_q3')} value={enjoyed} onChange={setEnjoyed} />
        <TextQuestion n={4} id="improve" title={t('fb_q4')} value={improve} onChange={setImprove} />

        <section className="fb-q glass" aria-labelledby="q5-title">
          <QuestionHead n={5} id="q5-title" title={t('fb_q5')} hint={t('fb_q5_hint')} />
          <div className="fb-chips" role="group" aria-labelledby="q5-title">
            {SOURCES.map((s) => (
              <label key={s} className={`fb-chip ${sources.includes(s) ? 'on' : ''}`}>
                <input type="checkbox" checked={sources.includes(s)} onChange={() => toggleSource(s)} />
                {sources.includes(s) && <Check size={14} strokeWidth={2.4} aria-hidden="true" />}
                <span>{t(`fb_src_${s}`)}</span>
              </label>
            ))}
          </div>
          {sources.includes('other') && (
            <label className="fb-other">
              <span>{t('fb_src_other_label')}</span>
              <input type="text" maxLength={120} value={sourceOther} onChange={(e) => setSourceOther(e.target.value)} />
            </label>
          )}
        </section>

        {/* Spam trap: hidden from people, filled in by bots. */}
        <div className="fb-trap" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>

        <div className="fb-submit">
          <div aria-live="polite" role="status">
            {showErrors && missing.length > 0 && <p className="fb-alert">{t('fb_missing')}</p>}
            {status === 'error' && <p className="fb-alert">{errorText}</p>}
          </div>
          <button type="submit" className="btn btn--gold btn--block" disabled={status === 'sending'} aria-busy={status === 'sending'}>
            {status === 'sending' ? t('fb_sending') : t('fb_submit')}
            {status !== 'sending' && <Send size={17} strokeWidth={2} aria-hidden="true" />}
          </button>
        </div>
      </form>
    </>
  )
}
