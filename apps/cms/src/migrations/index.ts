import * as migration_20261209_095915_initial from './20261209_095915_initial'
import * as migration_20261209_100500_baseline_publishing_ops from './20261209_100500_baseline_publishing_ops'
import * as migration_20261209_103922_mfa from './20261209_103922_mfa'
import * as migration_20261209_110000_audit_hardening from './20261209_110000_audit_hardening'

export const migrations = [
  {
    up: migration_20261209_095915_initial.up,
    down: migration_20261209_095915_initial.down,
    name: '20261209_095915_initial',
  },
  {
    up: migration_20261209_100500_baseline_publishing_ops.up,
    down: migration_20261209_100500_baseline_publishing_ops.down,
    name: '20261209_100500_baseline_publishing_ops',
  },
  {
    up: migration_20261209_103922_mfa.up,
    down: migration_20261209_103922_mfa.down,
    name: '20261209_103922_mfa',
  },
  {
    up: migration_20261209_110000_audit_hardening.up,
    down: migration_20261209_110000_audit_hardening.down,
    name: '20261209_110000_audit_hardening',
  },
]
