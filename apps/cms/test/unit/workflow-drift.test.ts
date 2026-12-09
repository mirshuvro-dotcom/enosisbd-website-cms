import { WORKFLOW_STATUSES } from '@enosis/content-rules'
import { describe, expect, it } from 'vitest'
import { CONTENT_STATUSES } from '../../src/fields/pageBase'

describe('workflow vocabulary', () => {
  it('content-rules statuses equal the Payload select options (and cms.content_status)', () => {
    expect([...WORKFLOW_STATUSES]).toEqual([...CONTENT_STATUSES])
  })
})
