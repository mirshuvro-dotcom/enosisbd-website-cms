import { describe, expect, it } from 'vitest'
import { closeFirstRegister } from '../../src/auth/endpoints'
import { Users } from '../../src/collections/Users'

describe('first-user registration is closed (AUTH-02, dev server)', () => {
  it("shadows Payload's built-in POST /users/first-register and always refuses", async () => {
    expect(Users.endpoints).toContain(closeFirstRegister)
    expect([closeFirstRegister.method, closeFirstRegister.path]).toEqual(['post', '/first-register'])
    const res = await closeFirstRegister.handler({} as never)
    expect(res.status).toBe(403)
    expect(JSON.stringify(await res.json())).toContain('pnpm db create-admin')
  })
})
