'use client'
import { useState, type SyntheticEvent } from 'react'
import styles from './forms.module.css'

const text = (form: FormData, name: string): string => {
  const v = form.get(name)
  return typeof v === 'string' ? v : ''
}

/** Only same-site admin and local site preview paths may be used after sign-in. */
const safeRedirect = (raw: string | null): string =>
  raw &&
  (/^\/admin(\/|$)/.test(raw) ||
    (process.env.NODE_ENV === 'development' && /^\/api\/admin\/v1\/site-preview\/[a-z0-9_-]+$/.test(raw)))
    ? raw
    : '/admin'

/**
 * Replaces Payload's login form: identical behaviour plus the authentication-code field the API requires from enrolled
 * accounts (AUTH-02). Failures are deliberately generic: the server never says which factor was wrong.
 */
export function LoginView() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const totp = text(form, 'totp').replace(/\s/g, '')
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'same-origin',
        // Payload's REST login handler forwards only email and password from the body, so the code travels in a header (the gate reads both).
        headers: { 'content-type': 'application/json', ...(totp ? { 'x-totp-code': totp } : {}) },
        body: JSON.stringify({ email: text(form, 'email'), password: text(form, 'password') }),
      })
      if (res.ok) {
        window.location.assign(safeRedirect(new URLSearchParams(window.location.search).get('redirect')))
        return
      }
      setError('Sign-in failed. Check your email, password and authentication code, then try again.')
    } catch {
      setError('The server could not be reached. Try again in a moment.')
    }
    setBusy(false)
  }

  return (
    <form className={styles['card']} onSubmit={(e) => void onSubmit(e)} aria-labelledby="login-title">
      <h1 className={styles['title']} id="login-title">
        Sign in
      </h1>
      <div className={styles['field']}>
        <label htmlFor="login-email">Email</label>
        <input id="login-email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className={styles['field']}>
        <label htmlFor="login-password">Password</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <div className={styles['field']}>
        <label htmlFor="login-totp">Authentication code</label>
        <input
          id="login-totp"
          name="totp"
          type="text"
          inputMode="numeric"
          pattern="[0-9 ]*"
          autoComplete="one-time-code"
          maxLength={7}
          aria-describedby="login-totp-hint"
        />
        <p className={styles['hint']} id="login-totp-hint">
          The 6-digit code from your authenticator app. Leave empty only if you have not set one up yet.
        </p>
      </div>
      {error ? (
        <p className={styles['error']} role="alert">
          {error}
        </p>
      ) : null}
      <button className={styles['button']} type="submit" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
