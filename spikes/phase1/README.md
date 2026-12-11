# Phase 1 spikes (SPK-01..04) — throwaway evidence, not production code

Run against a scratch PostgreSQL 16 with `pub.sql` applied:
`PAYLOAD_SECRET=<any 32+ char dev value> DATABASE_URI=postgresql://postgres@/spike?host=<socket-dir>&port=<port> npx tsx run.ts`
Dependencies used (not committed): payload / @payloadcms/{db-postgres,richtext-lexical,next} **3.95.0**, next 16.5.1, react 19.3.1, zod 4.6.7, tsx.
Result and caveats: `docs/phase-0/adr/SPIKE-REPORT-phase1.md`. Production code must NOT import from here.
