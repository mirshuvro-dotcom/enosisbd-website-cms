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
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}

export function buildHomeJsonLd(page: {
  name: string
  url: string
  visibleSummary?: string | undefined
  organization?: string | undefined
}) {
  const website = `${page.url}#website`
  const publisher = `${page.url}#organization`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${page.url}#webpage`,
        url: page.url,
        name: page.name,
        ...(page.visibleSummary ? { description: page.visibleSummary } : {}),
        isPartOf: { '@id': website },
      },
      {
        '@type': 'WebSite',
        '@id': website,
        url: page.url,
        ...(page.organization ? { name: page.organization, publisher: { '@id': publisher } } : {}),
      },
      ...(page.organization
        ? [{ '@type': 'Organization', '@id': publisher, name: page.organization, url: page.url }]
        : []),
    ],
  }
}
