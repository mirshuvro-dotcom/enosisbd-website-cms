/** One vocabulary for document status across every admin surface (chips, lists, dashboard, document screen). Pure. */
const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In review',
  changes_requested: 'Changes requested',
  approved: 'Approved',
  scheduled: 'Scheduled',
  published: 'Published',
  archived: 'Archived',
}

/** What happens next, in plain words, for a person who has not read the workflow doc. */
export const NEXT_STEP: Record<string, string> = {
  draft: 'Keep editing, then submit for review. Nothing is public yet.',
  in_review: 'Waiting for a reviewer to approve or request changes. Editing sends it back to draft.',
  changes_requested: 'A reviewer asked for changes. Edit the page, then submit it again.',
  approved: 'Approved. A publisher can publish it now.',
  scheduled: 'Scheduled to go live. It is not public yet.',
  published: 'Live on the website. Editing creates a new draft; the live page stays as it is until you publish again.',
  archived: 'Withdrawn from the website.',
}

export const statusLabel = (s: unknown): string => STATUS_LABEL[typeof s === 'string' ? s : 'draft'] ?? String(s)
