/** Architecture layer rules (docs/phase-0/03 §9, AGENTS.md invariants 1 & 3). Paths are relative to the cruise root. */
const PURE = '^packages/(sections|content-rules|snapshot-builder|seo)/'
module.exports = {
  forbidden: [
    {
      name: 'web-no-server-only',
      severity: 'error',
      comment: 'apps/web must not import CRM, Payload or DB clients (invariant 1).',
      from: { path: '^apps/web/' },
      to: {
        path: [
          '^packages/crm/',
          '^(node_modules/)?payload($|/)',
          '^(node_modules/)?@payloadcms/',
          '^(node_modules/)?(pg|drizzle-orm)($|/)',
        ],
      },
    },
    {
      name: 'content-api-reads-only',
      severity: 'error',
      comment:
        'The public API package never imports Payload, the CMS app, CRM or the pg driver: it gets a query function (invariant 1).',
      from: { path: '^packages/content-api/' },
      to: {
        path: [
          '^(node_modules/)?payload($|/)',
          '^(node_modules/)?@payloadcms/',
          '^(node_modules/)?pg($|/)',
          '^packages/crm/',
          '^apps/',
        ],
      },
    },
    {
      name: 'pure-packages-no-io',
      severity: 'error',
      comment: 'Business-rule packages stay pure: no React, Next, Payload, DB, or fs/net (invariant 3).',
      from: { path: PURE },
      to: {
        path: [
          '^(node_modules/)?(react|react-dom|next)($|/)',
          '^(node_modules/)?payload($|/)',
          '^(node_modules/)?(pg|drizzle-orm)($|/)',
        ],
        dependencyTypesNot: [],
      },
    },
    {
      name: 'pure-packages-no-node-io',
      severity: 'error',
      from: { path: PURE },
      to: { dependencyTypes: ['core'], path: '^(node:)?(fs|net|http|https|child_process|dns|tls)($|/)' },
    },
    {
      name: 'packages-not-apps',
      severity: 'error',
      comment: 'Dependencies point apps -> packages only.',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    { name: 'ui-not-apps', severity: 'error', from: { path: '^packages/ui/' }, to: { path: '^apps/' } },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    tsConfig: undefined,
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(\\.test\\.ts$|/dist/|/fixtures/)' },
  },
}
