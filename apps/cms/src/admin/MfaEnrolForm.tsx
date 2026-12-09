'use client'
import QRCode from 'qrcode'
import { useState, type SyntheticEvent } from 'react'
import styles from './forms.module.css'

const text = (form: FormData, name: string): string => {
  const v = form.get(name)
  return typeof v === 'string' ? v : ''
}

type Step = 'idle' | 'scan' | 'done'

const spaced = (s: string) => s.replace(/(.{4})/g, '$1 ').trim()

/** Drives POST /api/users/mfa/enrol then /confirm. The secret only ever travels between this browser and our own API. */
export function MfaEnrolForm() {
  const [step, setStep] = useState<Step>('idle')
  const [qr, setQr] = useState('')
  const [secret, setSecret] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function post(path: string, body?: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
    const res = await fetch(`/api/users/mfa/${path}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
    return { ok: res.ok, data }
  }

  async function start() {
    setBusy(true)
    setError('')
    try {
      const { ok, data } = await post('enrol')
      if (!ok) throw new Error(typeof data['error'] === 'string' ? data['error'] : 'Could not start set-up.')
      setSecret(String(data['secret']))
      setQr(await QRCode.toDataURL(String(data['otpauthUri']), { margin: 1, width: 220 }))
      setStep('scan')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start set-up.')
    }
    setBusy(false)
  }

  async function confirm(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    const code = text(new FormData(e.currentTarget), 'code').replace(/\s/g, '')
    setBusy(true)
    setError('')
    try {
      const { ok } = await post('confirm', { code })
      if (!ok) throw new Error('That code was not accepted. Check the time on your device and try the next code.')
      setStep('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm the code.')
    }
    setBusy(false)
  }

  if (step === 'done')
    return (
      <div className={[styles['card'], styles['wide']].join(' ')}>
        <p className={styles['ok']} role="status">
          Authenticator set up. From now on, sign in with your password and a 6-digit code.
        </p>
        <p>
          <a href="/admin">Continue to the dashboard</a>
        </p>
      </div>
    )

  return (
    <div className={[styles['card'], styles['wide']].join(' ')}>
      {step === 'idle' ? (
        <>
          <p>
            Your role needs a second step at sign-in. Use an authenticator app (for example Google Authenticator,
            Microsoft Authenticator or 1Password). You will scan a code and enter one 6-digit number to finish.
          </p>
          <button className={styles['button']} type="button" onClick={() => void start()} disabled={busy}>
            {busy ? 'Starting…' : 'Set up authenticator'}
          </button>
        </>
      ) : (
        <>
          <p>1. Scan this code with your authenticator app.</p>
          <img className={styles['qr']} src={qr} alt="QR code for your authenticator app" width={220} height={220} />
          <p className={styles['hint']}>Cannot scan? Enter this key manually (time-based, 6 digits):</p>
          <p className={styles['secret']}>{spaced(secret)}</p>
          <form className={styles['card']} onSubmit={(e) => void confirm(e)}>
            <div className={styles['field']}>
              <label htmlFor="mfa-code">2. Enter the 6-digit code it shows</label>
              <input
                id="mfa-code"
                name="code"
                inputMode="numeric"
                pattern="[0-9 ]*"
                autoComplete="one-time-code"
                maxLength={7}
                required
              />
            </div>
            <button className={styles['button']} type="submit" disabled={busy}>
              {busy ? 'Checking…' : 'Confirm'}
            </button>
          </form>
        </>
      )}
      {error ? (
        <p className={styles['error']} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
