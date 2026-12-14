import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/.next/**',
      '**/next-env.d.ts',
      'apps/cms/next.config.mjs',
      'apps/cms/src/app/(payload)/admin/importMap.js',
      'spikes/**',
      'packages/config/fixtures/**',
      'docs/**',
      'scripts/**',
      '**/*.cjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  { languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } } },
  {
    // AGENTS.md invariant: no raw HTML injection outside the RichText component.
    files: ['**/*.{ts,tsx}'],
    ignores: ['packages/ui/src/primitives/RichText.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'Only RichText may inject HTML (AGENTS.md).',
        },
      ],
    },
  },
  {
    // Payload-generated migrations have a fixed signature (db, payload, req); unused args there are not ours to remove.
    files: ['apps/cms/src/migrations/2*.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
  { files: ['**/*.config.{ts,js}'], extends: [tseslint.configs.disableTypeChecked] },
  {
    files: ['design/prototypes/public-demo/navigation.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: {
        document: 'readonly',
        Element: 'readonly',
        HTMLDetailsElement: 'readonly',
        IntersectionObserver: 'readonly',
        location: 'readonly',
        performance: 'readonly',
        requestAnimationFrame: 'readonly',
        window: 'readonly',
      },
    },
  },
)
