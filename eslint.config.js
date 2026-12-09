import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['**/dist/**', 'spikes/**', 'packages/config/fixtures/**', 'docs/**', 'scripts/**', '**/*.cjs'] },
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
  { files: ['**/*.config.{ts,js}'], extends: [tseslint.configs.disableTypeChecked] },
)
