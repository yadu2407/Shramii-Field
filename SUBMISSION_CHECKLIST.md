# Shramii submission checklist

- [ ] Push repository to GitHub and invite `@shramii-hiring` if private.
- [ ] Run `npm run typecheck` and `npm test`.
- [ ] Generate signed debug/release APK; do not commit the APK.
- [ ] Record the required 3–5 minute airplane-mode punch sequence.
- [ ] Record 2,000-row roster scroll with FPS/perf monitor visible.
- [ ] Measure cold start and APK size on the target Android device/emulator and replace README placeholders with real numbers.
- [ ] Confirm Hindi attendance flow and error states.
- [ ] Verify 100m accuracy rejection, geofence rejection, mock-location flag, double-tap/idempotency, app-kill recovery, punch-out dependency, incident/photo independence.
- [ ] Verify 401 refresh + exactly-one retry, then logout on failed refresh/retry.
- [ ] Confirm `.env` and secrets are not committed.
- [ ] Make several meaningful Git commits; avoid one giant initial commit.
- [ ] Complete the submission form with repository URL, APK link, recording link, actual hours, selected P1 features, and honest unfinished items.


## Before you submit

- [ ] Run `npm run typecheck` and `npm test`.
- [ ] Build the Android artifact on your machine; do not commit the APK.
- [ ] Measure APK size with `npm run measure:apk`.
- [ ] Record the required airplane-mode -> force-kill -> reconnect demo.
- [ ] Replace performance placeholders in README with real measurements.
- [ ] Make the GitHub repo/release links accessible in a private browser window.
- [ ] Read `DECISIONS.md` and be ready to explain every choice in the live round.
