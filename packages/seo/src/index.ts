export function buildAboutJsonLd(page: { name: string; url: string; visibleSummary?: string | undefined }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: page.name,
    url: page.url,
    ...(page.visibleSummary ? { description: page.visibleSummary } : {}),
  }
}

/** Encode data for an HTML script element without permitting an embedded tag to close it. */
export function serializeJsonLd(data: ReturnType<typeof buildAboutJsonLd>): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}
