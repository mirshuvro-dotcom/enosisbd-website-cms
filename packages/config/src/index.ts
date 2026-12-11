// Shared tooling config (dependency-cruiser rules live in dependency-cruiser.cjs)
export { devMfaExemptionProblems, envSchema, loadEnv, loadPublicWebEnv, parseDevMfaExemptEmails } from './env'
export type { Env } from './env'
export const PACKAGE = '@enosis/config' as const
