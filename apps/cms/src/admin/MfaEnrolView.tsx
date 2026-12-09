import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { MfaEnrolForm } from './MfaEnrolForm'

/** /admin/mfa — available to every signed-in user, including the powerless unenrolled session it exists to rescue. */
export function MfaEnrolView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const enrolled = (req.user as { mfaEnrolled?: boolean } | null)?.mfaEnrolled === true
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <h1>Two-step sign-in</h1>
        {enrolled ? (
          <p>
            An authenticator is already set up for this account. To replace it, ask an administrator to reset your
            two-step sign-in.
          </p>
        ) : (
          <MfaEnrolForm />
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
