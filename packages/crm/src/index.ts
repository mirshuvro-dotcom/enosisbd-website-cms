/** Validated, consented submission. Only the server-side delivery worker supplies this data. */
export type CrmSubmission = {
  submissionId: string
  idempotencyKey: string
  formKey: string
  fields: Readonly<Record<string, string | boolean>>
  consentNoticeVersion: string
  attribution: Readonly<Record<string, string>>
}

export type CrmDeliveryResult =
  | { status: 'confirmed'; recordId: string }
  | { status: 'retryable'; retryAfterSeconds?: number }
  | { status: 'rejected' }

/** Map approved fields and preserve idempotency across retries. Confirm only with a provider record ID. */
export interface CrmPort {
  deliver(submission: CrmSubmission, signal: AbortSignal): Promise<CrmDeliveryResult>
}
