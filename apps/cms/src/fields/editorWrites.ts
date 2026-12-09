import { allowField } from '../access/payload'

/** Field access for identity/content fields only editors write (doc 06 matrix: `content.edit`). */
export const editorWrites = { create: allowField('content.edit'), update: allowField('content.edit') }
