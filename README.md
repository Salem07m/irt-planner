# IRT study planner (Android)

Expo and React Native app. Works offline; alerts are alarms stored on the phone.

## Get the APK
1. GitHub, **Actions**, **Build APK**, **Run workflow**.
2. When it finishes, open **Releases** on your phone and download `irt-planner.apk`.
3. Install it and allow notifications.

Open the app at least once every two weeks: alerts are scheduled 14 days ahead.

## Change the plan
Exam dates: in the app. Classes, subject weights and date range: `DATA` in `src/core/plan.js`.

## Check
`npm test`, `npm run typecheck`, `npm run lint`
