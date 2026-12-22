import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { business } from '../config/business';
import {
  DRAFT_KEY, draftKeys, emptyQuote, options, summarize, validateQuote, validateStep,
  type Errors, type Quote,
} from '../lib/quote';
import './quote-wizard.css';

const STEPS = ['Your move', 'The property', 'Extra help', 'Contact', 'Review'];
const HEADINGS = [
  'Where are you moving?',
  'Tell us about the place you’re leaving.',
  'Would you like help with anything else?',
  'How do we reach you?',
  'Check it over, then send.',
];
const LABELS: Partial<Record<keyof Quote, string>> = {
  moveType: 'What are you moving?', from: 'Moving from', to: 'Moving to', date: 'Moving date',
  property: 'Type of property', size: 'Approximate size', name: 'Full name', phone: 'Phone',
  email: 'Email', contactMethod: 'Preferred contact method', consent: 'Permission to contact you',
  floor: 'Floor', accessNote: 'Access notes', notes: 'Notes', bestTime: 'Best time to reach you',
};

type Failure = 'not_configured' | 'rate_limited' | 'spam' | 'invalid' | 'timeout' | 'other';
const FAILURES: Record<Failure, string> = {
  not_configured: 'Online requests aren’t switched on yet, so this one was not sent.',
  rate_limited: 'We’ve had several requests from your connection, so this one was not sent. Please wait ten minutes, or call us.',
  spam: 'Our spam check stopped this request, so it was not sent. Please try again, or call us.',
  invalid: 'Some details need another look, so this was not sent.',
  timeout: 'The connection dropped before we could confirm your request arrived. It’s safe to press Send again: you won’t create a duplicate.',
  other: 'Something went wrong on our side and your request was not sent. Your answers are still here, so you can try again.',
};

const siteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined;

export default function QuoteWizard() {
  const [q, setQ] = useState<Quote>(emptyQuote);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [reference, setReference] = useState('');
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState('');

  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summaryBox = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const requestId = useRef('');
  const started = useRef(0);
  const inFlight = useRef(false);
  const moveFocus = useRef(false);

  // Restore move details from this browser session. Contact details are never stored.
  useEffect(() => {
    started.current = performance.now();
    requestId.current = crypto.randomUUID();
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10));
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}') as Record<string, unknown>;
      const safe = Object.fromEntries(draftKeys
        .filter((k) => k in saved && typeof saved[k] === typeof emptyQuote[k] && Array.isArray(saved[k]) === Array.isArray(emptyQuote[k]))
        .map((k) => [k, saved[k]]));
      setQ((prev) => ({ ...prev, ...safe }));
    } catch { /* storage blocked or malformed: start fresh */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || reference) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(draftKeys.map((k) => [k, q[k]]))));
    } catch { /* storage blocked */ }
  }, [q, ready, reference]);

  // Typed answers live only in memory, so warn before a stray refresh once contact details are in.
  useEffect(() => {
    if (reference || !(q.name || q.phone || q.email)) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [q.name, q.phone, q.email, reference]);

  useEffect(() => { if (summary) summaryBox.current?.focus(); }, [summary, errors]);

  const set = <K extends keyof Quote>(key: K, value: Quote[K]) => {
    setQ((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  };
  const toggle = (key: 'access' | 'extras' | 'discuss', value: string) =>
    set(key, q[key].includes(value) ? q[key].filter((v) => v !== value) : [...q[key], value]);

  /** Validate a single field when the visitor leaves it, but only once it has something in it. */
  const check = (key: keyof Quote) => () => {
    if (!q[key]) return;
    const message = validateStep(step, q).errors[key];
    setErrors((prev) => { const { [key]: _, ...rest } = prev; return message ? { ...rest, [key]: message } : rest; });
  };

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setErrors({}); setSummary(false); setFailure(null);
    moveFocus.current = true;
    setStep(to);
  };

  const next = () => {
    const result = validateStep(step, q);
    if (Object.keys(result.errors).length) {
      setErrors(result.errors); setSummary(true);
      return;
    }
    setQ((prev) => ({ ...prev, ...result.values }));
    go(editing ? 4 : step + 1);
    setEditing(false);
  };

  /** Runs when the incoming panel mounts, so focus never lands on the one leaving. */
  const onEnter = () => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    heading.current?.focus({ preventScroll: true });
    const top = root.current!.getBoundingClientRect().top;
    if (top < 80 || top > innerHeight * 0.5)
      scrollTo({ top: scrollY + top - 110, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const send = async () => {
    if (inFlight.current) return;
    const { values, errors: found } = validateQuote(q);
    if (!values) {
      const bad = [0, 1, 2, 3].find((i) => Object.keys(validateStep(i, q).errors).length) ?? 0;
      go(bad); setErrors(found); setSummary(true);
      return;
    }
    inFlight.current = true;
    setSending(true); setFailure(null);
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 20_000);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abort.signal,
        body: JSON.stringify({
          requestId: requestId.current,
          elapsed: Math.round(performance.now() - started.current),
          website: honeypot.current?.value ?? '',
          turnstile: document.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]')?.value,
          quote: values,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; reference?: string; code?: string } | null;
      if (res.ok && data?.ok === true && data.reference) {
        try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* nothing stored */ }
        moveFocus.current = true;
        setReference(data.reference);
      } else {
        setFailure(data?.code && data.code in FAILURES ? (data.code as Failure) : 'other');
      }
    } catch {
      setFailure(abort.signal.aborted ? 'timeout' : 'other');
    } finally {
      clearTimeout(timer);
      inFlight.current = false;
      setSending(false);
    }
  };

  const copy = async () => {
    const text = summarize(q).filter((s) => s.rows.length)
      .map((s) => `${s.title}\n${s.rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };

  const field = (key: keyof Quote) => ({ id: `q-${key}`, error: errors[key] });
  const describe = (key: keyof Quote, help = false) => ({
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': [errors[key] && `q-${key}-err`, help && `q-${key}-help`].filter(Boolean).join(' ') || undefined,
  });

  const motionProps = {
    initial: 'enter', animate: 'center', exit: 'exit', custom: dir,
    variants: {
      enter: (d: number) => ({ opacity: 0, x: d * 44 }),
      center: { opacity: 1, x: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const } },
      exit: (d: number) => ({ opacity: 0, x: d * -28, transition: { duration: 0.16, ease: 'easeIn' as const } }),
    },
  };

  if (reference) {
    return (
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <div ref={root} className="qw qw-done">
            <m.svg viewBox="0 0 72 72" className="qw-seal" aria-hidden="true" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
              <circle cx="36" cy="36" r="34" />
              <m.path d="M21 37.5l10.500 10.500L52 26" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }} />
            </m.svg>
            <h2 className="display h-lg" tabIndex={-1} ref={(el) => { heading.current = el; if (el) onEnter(); }}>Your request is in{q.name ? `, ${q.name.trim().split(/\s+/)[0]}` : ''}.</h2>
            <p className="lead">We’ll go over the details and reply by {({ phone: 'phone', text: 'text', whatsapp: 'WhatsApp', email: 'email' } as Record<string, string>)[q.contactMethod]}. We’re open {business.hours.display}.</p>
            <p className="qw-ref">Reference <strong>{reference}</strong></p>
            <div className="qw-row">
              <a className="btn btn-ink" href="/moving-checklist/">Open the moving checklist</a>
              <a className="btn btn-line" href={`tel:${business.phone.tel}`}>Call {business.phone.display}</a>
            </div>
          </div>
        </MotionConfig>
      </LazyMotion>
    );
  }

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div ref={root} className="qw" data-ready={ready}>
          <ol className="qw-steps" style={{ '--p': step / 4 } as React.CSSProperties}>
            {STEPS.map((label, i) => (
              <li key={label} className={i < step ? 'done' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}>
                <span className="qw-knot" aria-hidden="true">
                  {i < step ? <svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}
                </span>
                <span className="qw-name">{label}</span>
              </li>
            ))}
          </ol>
          <p className="qw-count">Step {step + 1} of 5<span>: {STEPS[step]}</span></p>

          <form noValidate onSubmit={(e) => { e.preventDefault(); step === 4 ? void send() : next(); }}>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <m.div key={step} {...motionProps} className="qw-panel">
                <h2 className="h-md qw-h" tabIndex={-1} ref={(el) => { if (el) { heading.current = el; onEnter(); } }}>{HEADINGS[step]}</h2>

                {summary && Object.keys(errors).length > 0 && (
                  <div ref={summaryBox} tabIndex={-1} className="qw-errors" role="alert">
                    <p><strong>Please fix {Object.keys(errors).length === 1 ? 'one thing' : `${Object.keys(errors).length} things`} to continue</strong></p>
                    <ul>{(Object.keys(errors) as (keyof Quote)[]).map((k) => <li key={k}><a href={`#q-${k}`} onClick={(e) => { e.preventDefault(); const el = document.getElementById(`q-${k}`); (el?.matches('fieldset') ? el.querySelector('input') : el)?.focus(); }}>{LABELS[k] ?? k}</a></li>)}</ul>
                  </div>
                )}

                {step === 0 && <>
                  <Choices {...field('moveType')} legend={LABELS.moveType!} name="moveType" map={options.moveType} value={q.moveType} onPick={(v) => set('moveType', v)} />
                  <div className="qw-two">
                    <Field {...field('from')} label={LABELS.from!} help="City, postal code or full address">
                      <input id="q-from" type="text" autoComplete="off" value={q.from} maxLength={160} onChange={(e) => set('from', e.target.value)} onBlur={check('from')} {...describe('from', true)} required />
                    </Field>
                    <Field {...field('to')} label={LABELS.to!} help="A city is fine if you don’t have an address yet">
                      <input id="q-to" type="text" autoComplete="off" value={q.to} maxLength={160} onChange={(e) => set('to', e.target.value)} onBlur={check('to')} {...describe('to', true)} required />
                    </Field>
                  </div>
                  <div className="qw-two qw-end">
                    <Field {...field('date')} label="Preferred moving date" optional={q.flexible}>
                      <input id="q-date" type="date" min={today || undefined} value={q.date} onChange={(e) => set('date', e.target.value)} {...describe('date')} />
                    </Field>
                    <Tick label="My date is flexible" checked={q.flexible} onChange={(v) => { set('flexible', v); if (v) setErrors(({ date: _, ...rest }) => rest); }} />
                  </div>
                </>}

                {step === 1 && <>
                  <Choices {...field('property')} legend={LABELS.property!} name="property" map={options.property} value={q.property} onPick={(v) => set('property', v)} />
                  <Choices {...field('size')} legend={LABELS.size!} name="size" map={options.size} value={q.size} onPick={(v) => set('size', v)} />
                  <div className="qw-two">
                    <Field {...field('floor')} label="Which floor?" optional>
                      <input id="q-floor" type="text" value={q.floor} maxLength={40} placeholder="For example, 12th" onChange={(e) => set('floor', e.target.value)} {...describe('floor')} />
                    </Field>
                    <Field {...field('elevator')} label="Is there an elevator?" optional>
                      <select id="q-elevator" value={q.elevator} onChange={(e) => set('elevator', e.target.value)} {...describe('elevator')}>
                        <option value="">Choose one</option>
                        {Object.entries(options.elevator).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Checks id="q-access" legend="Anything that affects access?" map={options.access} value={q.access} onToggle={(v) => toggle('access', v)} />
                  <Field {...field('accessNote')} label="More about access" optional>
                    <textarea id="q-accessNote" rows={2} maxLength={400} value={q.accessNote} onChange={(e) => set('accessNote', e.target.value)} {...describe('accessNote')} />
                  </Field>
                </>}

                {step === 2 && <>
                  <Checks id="q-extras" legend="Add to my quote" map={options.extras} value={q.extras} onToggle={(v) => toggle('extras', v)} />
                  <Checks id="q-discuss" legend="I’d like to talk about" help="We’ll confirm whether and how we can help before you book." map={options.discuss} value={q.discuss} onToggle={(v) => toggle('discuss', v)} />
                  <Field {...field('notes')} label="Anything else we should know?" optional help="Large pieces, fragile items, tight corners, building rules">
                    <textarea id="q-notes" rows={4} maxLength={1500} value={q.notes} onChange={(e) => set('notes', e.target.value)} {...describe('notes', true)} />
                  </Field>
                </>}

                {step === 3 && <>
                  <Field {...field('name')} label={LABELS.name!}>
                    <input id="q-name" type="text" autoComplete="name" maxLength={100} value={q.name} onChange={(e) => set('name', e.target.value)} onBlur={check('name')} {...describe('name')} required />
                  </Field>
                  <div className="qw-two">
                    <Field {...field('phone')} label={LABELS.phone!}>
                      <input id="q-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} value={q.phone} onChange={(e) => set('phone', e.target.value)} onBlur={check('phone')} {...describe('phone')} required />
                    </Field>
                    <Field {...field('email')} label={LABELS.email!} optional={q.contactMethod !== 'email'}>
                      <input id="q-email" type="email" inputMode="email" autoComplete="email" maxLength={160} value={q.email} onChange={(e) => set('email', e.target.value)} onBlur={check('email')} {...describe('email')} />
                    </Field>
                  </div>
                  <Choices {...field('contactMethod')} legend="How should we reply?" name="contactMethod" map={options.contactMethod} value={q.contactMethod} onPick={(v) => set('contactMethod', v)} />
                  <Field {...field('bestTime')} label="Best time to reach you" optional>
                    <input id="q-bestTime" type="text" maxLength={120} value={q.bestTime} placeholder="For example, weekdays after 5" onChange={(e) => set('bestTime', e.target.value)} {...describe('bestTime')} />
                  </Field>
                  <div>
                    <Tick id="q-consent" label="GRD may contact me about this moving quote." checked={q.consent} onChange={(v) => set('consent', v)} describe={describe('consent')} />
                    {errors.consent && <p className="qw-err" id="q-consent-err">{errors.consent}</p>}
                    <p className="qw-help">We use these details to prepare and discuss your quote. <a href="/privacy/" target="_blank" rel="noopener">How we handle your information (opens in a new tab)</a></p>
                  </div>
                </>}

                {step === 4 && <>
                  <div className="qw-review">
                    {summarize(q).map((s) => (
                      <section key={s.title}>
                        <div className="qw-review-head"><h3>{s.title}</h3><button type="button" onClick={() => { setEditing(true); go(s.step); }} disabled={sending}>Edit<span className="sr-only"> {s.title.toLowerCase()}</span></button></div>
                        {s.rows.length ? <dl>{s.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : <p className="qw-help">Nothing added.</p>}
                      </section>
                    ))}
                  </div>
                  <p className="qw-help">Sending this doesn’t book anything or cost anything. It asks GRD for a quote.</p>
                  {siteKey && <Turnstile siteKey={siteKey} />}
                </>}
              </m.div>
            </AnimatePresence>

            <div className="qw-trap" aria-hidden="true"><label>Website<input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

            <div role="alert">
              {failure && (
                <div className="qw-errors qw-fail">
                  <p><strong>{FAILURES[failure]}</strong></p>
                  {failure !== 'timeout' && <p>You can also reach us directly. Copy your answers so you don’t have to type them twice.</p>}
                  <div className="qw-row">
                    <button type="button" className="btn btn-ink" onClick={copy}>{copied ? 'Copied' : 'Copy my answers'}</button>
                    <a className="btn btn-line" href={`tel:${business.phone.tel}`}>Call {business.phone.display}</a>
                    {business.whatsapp.enabled && <a className="btn btn-line" href={business.whatsapp.url} target="_blank" rel="noopener">WhatsApp</a>}
                    {business.email && <a className="btn btn-line" href={`mailto:${business.email}`}>Email</a>}
                  </div>
                </div>
              )}
            </div>

            <div className="qw-nav">
              {step > 0 && !editing && <button type="button" className="btn btn-line" onClick={() => go(step - 1)} disabled={sending}>Back</button>}
              <button type="submit" className="btn btn-gold" aria-disabled={sending || undefined}>
                {sending ? <><span className="qw-spin" aria-hidden="true" />Sending</> : step === 4 ? 'Send my request' : editing ? 'Save and return to review' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

function Field({ id, label, help, error, optional, children }: { id: string; label: string; help?: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="qw-field" data-bad={!!error || undefined}>
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {children}
      {error ? <p className="qw-err" id={`${id}-err`}>{error}</p> : null}
      {help && <p className="qw-help" id={`${id}-help`}>{help}</p>}
    </div>
  );
}

function Choices({ id, legend, name, map, value, onPick, error }: { id: string; legend: string; name: string; map: Record<string, string>; value: string; onPick: (v: string) => void; error?: string }) {
  return (
    <fieldset id={id} aria-describedby={error ? `${id}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="qw-opts">
        {Object.entries(map).map(([v, l]) => (
          <label key={v} className="qw-opt"><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} aria-invalid={error ? true : undefined} /><span>{l}</span></label>
        ))}
      </div>
      {error && <p className="qw-err" id={`${id}-err`}>{error}</p>}
    </fieldset>
  );
}

function Checks({ id, legend, help, map, value, onToggle }: { id: string; legend: string; help?: string; map: Record<string, string>; value: string[]; onToggle: (v: string) => void }) {
  return (
    <fieldset id={id} aria-describedby={help ? `${id}-help` : undefined}>
      <legend>{legend}</legend>
      {help && <p className="qw-help" id={`${id}-help`}>{help}</p>}
      <div className="qw-opts">
        {Object.entries(map).map(([v, l]) => (
          <label key={v} className="qw-opt"><input type="checkbox" checked={value.includes(v)} onChange={() => onToggle(v)} /><span>{l}</span></label>
        ))}
      </div>
    </fieldset>
  );
}

function Tick({ id, label, checked, onChange, describe }: { id?: string; label: string; checked: boolean; onChange: (v: boolean) => void; describe?: object }) {
  return <label className="qw-opt qw-tick"><input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} {...describe} /><span>{label}</span></label>;
}

/** Cloudflare's spam check. Loads only on the review step, and only when a site key is set. */
function Turnstile({ siteKey }: { siteKey: string }) {
  useEffect(() => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    document.head.append(s);
    return () => s.remove();
  }, []);
  return <div className="cf-turnstile" data-sitekey={siteKey} data-theme="light" />;
}
