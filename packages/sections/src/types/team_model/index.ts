import { z } from 'zod'
import { defineSection } from '../../define'
import { many, optText, text } from '../../fields'

/**
 * `team_model` (template C: "Team composition OR service coverage (configurable, not both)"). One section, two variants, so a page
 * cannot hold both: `team` lists the roles in a dedicated team, `coverage` lists what a managed service covers. 2–10 rows
 * {name, text, note}. `note` is a short qualifier (e.g. "typically 1–2"); the CMS does not check numbers, so a headcount or coverage
 * hour is a claim reviewers must clear (invariant 7). People are never named here (use `team_grid` for verified authors).
 */
export const teamModel = defineSection({
  type: 'team_model',
  schemaVersion: 1,
  label: 'Team composition or service coverage',
  variants: ['team', 'coverage'],
  schema: z.object({
    items: z
      .array(z.object({ name: text(80), text: text(240), note: optText(60) }))
      .min(2)
      .max(10),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(2, (i) => ({ name: `Role ${String(i + 1)}`, text: 'What this role does.' })) },
    typical: {
      items: many(5, (i) => ({ name: `Role ${String(i + 1)}`, text: 'What this role does.', note: 'As needed' })),
    },
    max: { items: many(10, () => ({ name: 'x'.repeat(80), text: 'x'.repeat(240), note: 'x'.repeat(60) })) },
    longText: {
      items: many(2, () => ({
        name: 'A long role name that wraps over lines',
        text: 'A long description of the role. '.repeat(6).trim(),
        note: 'A long qualifier note',
      })),
    },
  },
})
