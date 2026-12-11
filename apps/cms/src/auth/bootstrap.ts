import type { Payload } from 'payload'

/**
 * First-Super-Admin bootstrap (AUTH-02). Refuses once any administrator or Super Admin exists, so it cannot be used later as a
 * privilege-escalation path. The new account has no MFA yet and is therefore powerless until it enrols
 * (POST /api/users/mfa/enrol, then /mfa/confirm). Never logs or returns the password.
 */
export async function bootstrapAdmin(
  payload: Payload,
  input: { email: string; password: string },
): Promise<{ id: string }> {
  if (input.password.length < 12) throw new Error('Password must be at least 12 characters.')
  const existing = await payload.find({
    collection: 'users',
    where: { or: [{ roles: { contains: 'superadmin' } }, { roles: { contains: 'administrator' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.totalDocs > 0)
    throw new Error('An administrator already exists; bootstrap is disabled. Use the admin UI to manage users.')
  const user = await payload.create({
    collection: 'users',
    data: { email: input.email, password: input.password, roles: ['superadmin'] },
    overrideAccess: true,
  })
  return { id: String(user.id) }
}
