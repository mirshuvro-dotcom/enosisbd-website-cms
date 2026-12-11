// Shared tooling config (dependency-cruiser rules live in dependency-cruiser.cjs)
export { envSchema, loadEnv, loadPublicWebEnv } from './env'
export type { Env } from './env'
export const PACKAGE = '@enosis/config' as const
