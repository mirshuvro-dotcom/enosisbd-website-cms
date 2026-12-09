import { Users } from './Users'

/** Every collection registered with Payload. The audit-coverage test iterates this list: a collection without audit hooks fails CI. */
export const collections = [Users]
