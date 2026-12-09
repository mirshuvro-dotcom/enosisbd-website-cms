import { createRegistry } from './registry'
import { challenges } from './types/challenges'

/**
 * THE registry. Adding a section type = one folder under `types/` + one line here (SCT-01). The v1 catalogue of doc 05 §2
 * arrives in SCT-02; service templates wait for FND-01.
 */
export const SECTIONS = createRegistry([challenges])
