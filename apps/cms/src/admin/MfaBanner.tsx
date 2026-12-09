import type { ServerProps } from 'payload'
import { mfaRequired } from '../auth/mfa'
import styles from './forms.module.css'

/** Dashboard notice for accounts that must enrol (they hold no permissions until they do). */
export function MfaBanner({ user }: ServerProps) {
  const u = user as { mfaEnrolled?: boolean; roles?: string[] } | null | undefined
  if (!u || u.mfaEnrolled === true || !mfaRequired(u)) return null
  return (
    <p className={styles['banner']} role="status">
      Set up your authenticator to unlock the rest of the admin. Until then you can only see your own account.{' '}
      <a href="/admin/mfa">Set up now</a>
    </p>
  )
}
