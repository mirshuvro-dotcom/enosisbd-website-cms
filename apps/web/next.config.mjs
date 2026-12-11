/** The public web process calls the published Content API and has no CMS database credentials. */
export default {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ['@enosis/config', '@enosis/seo', '@enosis/ui', '@enosis/sections'],
  outputFileTracingIncludes: {
    '/site-assets/*': [
      '../../packages/tokens/tokens.css',
      '../../design/prototypes/phase-2/concepts.css',
      '../../design/prototypes/public-demo/demo.css',
      '../../design/prototypes/public-demo/navigation.js',
      '../../design/prototypes/public-demo/homepage-assets/*.svg',
      '../../design/prototypes/service-templates/assets/fonts/*.woff2',
      '../../design/prototypes/service-templates/assets/brand/enosis-logo.png',
      '../../design/prototypes/service-templates/assets/brand/enosis-logo-light.svg',
    ],
    '/*': ['../../design/prototypes/public-demo/public-layouts.json'],
  },
}
