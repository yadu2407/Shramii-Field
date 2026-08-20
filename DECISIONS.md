# Shramii Field — Architecture Decisions

## ADR-001 — MMKV for the durable outbox
**Context:** Punch intent must survive process death and be fast on 2–3 GB RAM devices.\
**Options:** AsyncStorage, SQLite, WatermelonDB, MMKV.\
**Choice:** MMKV for this take-home because the outbox is small, key/value shaped, and needs atomic replacement of compact JSON records.\
**Trade-off:** SQLite is a better long-term choice for tens of thousands of queued records and indexed queries; migration would be isolated behind `outboxStore`.

## ADR-002 — Zustand for client state
**Context:** UI state is small; server cache must not be confused with client/session state.\
**Options:** Redux Toolkit, Zustand, Jotai, TanStack Query.\
**Choice:** Zustand for minimal client state, while roster cache and sync persistence live behind repositories/stores.\
**Trade-off:** We give up some Redux ecosystem conventions, so state mutation boundaries must stay explicit.

## ADR-003 — Framework-independent SyncEngine
**Context:** Retry, ordering and idempotency are the highest-value grading area.\
**Options:** React hooks/effects, middleware, a standalone domain service.\
**Choice:** Standalone `SyncEngine` with injected transport and durable store.\
**Trade-off:** Slightly more plumbing, but it is unit-testable without rendering React and survives lifecycle changes.

## ADR-004 — Client-generated idempotency keys
**Context:** Double taps, retries and process death must never create duplicate punches.\
**Options:** Server timestamps, random request IDs only, client idempotency key persisted with the punch.\
**Choice:** Persist a unique idempotency key as part of every punch and send it on every retry.\
**Trade-off:** The backend must retain an idempotency record long enough to cover retry windows.

## ADR-005 — Private filesystem media
**Context:** Selfies must be under 200 KB, must not be base64 in AsyncStorage/database, and must not be world-readable.\
**Options:** Base64 in JSON, public media directory, app-private filesystem.\
**Choice:** App-private filesystem URI referenced by the punch/incident payload.\
**Trade-off:** Media lifecycle and cleanup need explicit retention handling in production.

## ADR-006 — Cache-first roster
**Context:** Cold start must not wait for network and offline launch must look normal.\
**Options:** Network-first, cache-first with foreground blocking revalidation, cache-first background revalidation.\
**Choice:** Load local cache immediately, then revalidate in the background.\
**Trade-off:** The first view can be stale, so a visible “Updated Xm ago” indicator is required.

## ADR-007 — QR + biometric as the two P1 features
**Context:** At least two P1 features are requested.\
**Options:** Background location, QR patrol, supervisor map, push, biometric.\
**Choice:** QR patrol and biometric re-auth because they add useful field controls without making the core offline sync dependent on OS background execution.\
**Trade-off:** Background location would provide richer supervisor visibility but carries significant Android 12+/OEM battery-killer complexity.

## ADR-008 — Mock server in the repository
**Context:** The assignment explicitly forbids a real backend but requires mocked backend behavior and seed data.\
**Options:** MSW, json-server, Mockoon, custom Express mock.\
**Choice:** Small Express mock server because auth, idempotency, 422/401 behavior and 2,000-row seed data are explicit and easier to inspect.\
**Trade-off:** It is more code than json-server, but the behavior is deterministic and self-documenting.
