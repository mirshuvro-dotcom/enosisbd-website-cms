import { createPublicApi } from '@enosis/content-api'
import type { Endpoint, PayloadRequest } from 'payload'
import type { Pool } from 'pg'

async function handle(req: PayloadRequest): Promise<Response> {
  const { pool } = req.payload.db as unknown as { pool: Pool }
  const api = createPublicApi({
    async query(sql, parameters) {
      const connection = await pool.connect()
      try {
        await connection.query('begin read only')
        await connection.query('set local role enosis_public_ro')
        const result = await connection.query<Record<string, unknown>>(sql, parameters)
        await connection.query('rollback')
        connection.release()
        return result
      } catch (error) {
        // Close the connection rather than return it with an uncertain role or transaction state.
        connection.release(true)
        throw error
      }
    },
  })
  if (!req.url) return new Response(null, { status: 400 })
  return api.handle(new Request(req.url, { headers: req.headers }))
}

export const publicContentEndpoints: Endpoint[] = [
  '/routes/resolve',
  '/navigation',
  '/site-settings',
  '/site-shell',
  '/sitemap',
  '/lists/:collection',
].map((path) => ({
  path: '/public/v1' + path,
  method: 'get',
  handler: handle,
}))
