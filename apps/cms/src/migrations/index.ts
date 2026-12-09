import * as m20261209_095915_initial from './20261209_095915_initial'
import * as m20261209_100500_baseline_publishing_ops from './20261209_100500_baseline_publishing_ops'

/** Ordered by name. Payload-generated files are appended by `pnpm db create`; keep hand-written ones in order here. */
export const migrations = [
  { up: m20261209_095915_initial.up, down: m20261209_095915_initial.down, name: '20261209_095915_initial' },
  {
    up: m20261209_100500_baseline_publishing_ops.up,
    down: m20261209_100500_baseline_publishing_ops.down,
    name: '20261209_100500_baseline_publishing_ops',
  },
]
