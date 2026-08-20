# Shramii Field

React Native / Expo prebuild Android assignment focused on offline-first attendance and a durable sync engine.

## What is implemented

- Phone + OTP demo auth (`123456` succeeds; `000000`/other values return 422).
- Secure access/refresh tokens with silent refresh and one retry on 401.
- Cold start uses secure session state and local roster cache before network revalidation.
- 2,000 seeded roster rows with cache-first rendering and background refresh.
- Offline punch-in/out with GPS, 100m accuracy gate, geofence validation, mock-location flagging, private selfie file, and client idempotency key.
- Durable MMKV outbox with dependency ordering, exponential backoff + jitter, bounded retries, dead-letter/rejected states, and reactive debug view.
- Incident reports with Hindi text input and up to three independent photo jobs; incident text is its own outbox item and each photo depends on that text item.
- English/Hindi runtime switch persisted across launches.
- P1: QR patrol checkpoint queue and biometric re-auth before punches.
- Hermes enabled, error boundary, TypeScript strict mode, test suite.

## Run in 3 commands

```bash
npm install && npm run install:mock
npm run mock
npx expo run:android
```

Run the mock server on the same machine as the Android emulator. The default Android emulator API host is `10.0.2.2:3000`. For a physical phone set `EXPO_PUBLIC_API_URL` to the computer's LAN IP before prebuild/build.

## Architecture

```text
UI (React Navigation)
  |\
  | +--> Zustand client state ----> local cache (AsyncStorage)
  |
  +--> Domain services -----------> durable outbox (MMKV)
                                      |
                                      v
                              framework-free SyncEngine
                               |       |       |
                            retry   ordering  idempotency
                               |       |       |
                               +-------+-------+
                                       |
                                       v
                                Mock REST API
```

Server cache and client state are intentionally separated: roster data is cached/revalidated by `rosterStore`; UI/session state lives in Zustand; durable write intent lives in `outboxStore`; sync behavior lives in `SyncEngine` and does not depend on React.

## Single punch data flow

1. Guard selects a roster row and Punch In.
2. Biometric re-auth runs when hardware is available.
3. Location is captured; accuracy >100m is rejected and the guard is told to retry.
4. Distance is checked against the roster site's radius. Mock location is flagged but never blocks the punch.
5. Selfie is captured and kept in the app-private filesystem; it is not base64 and is not stored in the database/outbox payload.
6. A client idempotency key is generated and the punch is written to the durable store before any network attempt.
7. UI confirms immediately. The outbox item is `queued`.
8. On connectivity, SyncEngine processes dependencies and retries transient failures with exponential backoff + jitter.
9. The mock server treats the idempotency key as the unique punch key.
10. Terminal 4xx validation becomes `rejected`; repeated retryable failures become `dead-letter`.

## Demo sequence

Use the assignment's exact sequence: Airplane mode ON -> punch in -> selfie -> force kill -> reopen -> verify pending -> restore connectivity -> sync -> synced -> verify no duplicate.

## Performance evidence

The roster uses `FlatList` with 2,000 seeded rows, bounded render batches, a fixed row layout, clipping, and a 7-screen window. Record a real device/emulator run with the RN perf/FPS monitor visible and replace the placeholders below with measured values before submission:

- Cold start target: <1.5s to home when a session exists and network is unavailable.
- Roster scroll target: stable ~60 FPS on a representative budget Android device.
- Release APK size: run `npm run measure:apk` after generating the release APK.

Do not claim these numbers without measuring them on the submission device.

## Testing

The test suite covers geofence accuracy/radius, idempotency key uniqueness, retry classification/backoff, outbox CRUD, dependency ordering, retry-to-dead-letter, terminal rejection, incident/photo dependency, and an RNTL integration test that drives an offline punch UI into the durable outbox path. Native camera/location behavior is mocked at the integration boundary because those modules require a device.

## Known gaps / honest notes

- The mock server is intentionally small and is not a real auth/backend/database.
- Android build artifacts are not committed.
- GPS `mocked` behavior varies by Android/Expo version; the server is the final fraud decision-maker.
- Selfie compression is verified by file size before the punch is queued. If a particular handset still produces an oversized image, lower the resize/compression settings further.
- The P1 QR implementation queues a scan; a production implementation would validate against a signed cached checkpoint list and site assignment.
- Background location was not selected because it adds meaningful Android 12+/OEM battery-killer complexity within the assignment timebox.

## Scalability answers

### 1. 50,000 roster rows / 300 sites
Move roster persistence from a JSON cache to indexed SQLite/WatermelonDB with date/site indexes and incremental sync tokens. Keep the API paginated and fetch only the visible date/site windows. Render with FlashList or a carefully measured FlatList and stable item heights. The local DB becomes the source for the read path; network pages update it in the background.

### 2. 10,000 punches in five minutes
The client must never retry aggressively in a synchronized burst. Each device queues locally, adds jitter, and drains at a bounded concurrency. Idempotency keys make retries safe. Server-side rate limits and queueing are still required, but client jitter prevents every device from stampeding at once.

### 3. Device clock wrong by four hours
Treat the server receipt time as authoritative and keep the device timestamp only as evidence. Record location capture time, monotonic elapsed time where available, and the last known server time offset. Flag large clock skew for review rather than silently changing the punch.

### 4. Hotfix to 8,000 devices in four hours
Use staged Play/internal distribution or an enterprise MDM with a signed release, then roll out to a small cohort before widening. Keep the server backward-compatible during the rollout. It stops working if devices cannot receive the update because of OEM/MDM restrictions or connectivity, so the client must also tolerate mixed app versions.

### 5. Server later rejects a punch
The sync response must be able to mark the idempotent punch as rejected with a machine-readable reason such as `GUARD_NOT_ASSIGNED`. The client persists that terminal status and exposes it in the pending/debug/attendance history. The guard sees an actionable message that the punch was rejected for payroll review; the original evidence is retained according to the retention policy.

### 6. Three more apps share 60% of the code
Use a monorepo with packages such as `domain`, `sync`, `api-contracts`, `storage`, `ui`, and app-specific feature packages. Keep platform/native adapters behind interfaces. Without that separation, shared code becomes a dependency trap where changing one app breaks another app's navigation, storage, or native assumptions.

### 7. Fake GPS last month
The client must have recorded a tamper/fake-location signal alongside every punch: provider/mock flag, coordinates, accuracy, timestamp, device/app version, and a stable punch idempotency key. The server must retain these audit events and make them queryable by guard/date/site. Because the assignment says fraud is a server-side decision, the client should report evidence rather than silently reject.

## DECISIONS.md

See `DECISIONS.md` for the ADR-style trade-offs requested by the assignment.
