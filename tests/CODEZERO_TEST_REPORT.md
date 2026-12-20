# CodeZero Functional Test Report

## Run summary

- **Target:** Frigga CodeZero VS Code extension, exercised against the `PlacementTracking` repository. The application itself was not the QA target.
- **Cases:** 25 manual functional scenarios
- **Final status after retesting:** 24 Pass, 1 Fail, 0 Blocked
- **Environment:** VS Code 1.151.0; CodeZero 2.3.5, build 53 (`944a9ce`); Ubuntu 26.04.1 LTS; Node.js 22.22.1; repository commit `4ffe513`.
- **Execution date:** 2026-12-20.
- **Provider:** The initial CodeZero chat used Claude Code and failed because its CLI was not authenticated. CodeZero's Frigga account was authenticated on the free tier. The user switched to OpenRouter's free provider and supplied the subsequent CodeZero chat replies; no Claude subscription was required.
- **Evidence:** CodeZero output-channel log plus the prompt/response transcripts supplied during testing. The CodeZero webview was not exposed to this test session, so no genuine screenshots or recordings could be captured. No screenshots were fabricated.
- **Repository changes:** No application source changes. This report is the only file added.

The CodeZero prompts were run in the user's CodeZero chat. I independently checked the claims against the local source and reran challenged questions as follow-ups. Statuses below reflect the final result where a retest occurred; first-run errors are retained in the Actual Result column and bug reports.

## Test cases

| Test Case ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| CZ-001 | Installation and activation | VS Code and CodeZero installed | Inspect the CodeZero output log at startup | Extension version/build and chat startup are reported | Log reported CodeZero 2.3.5+53 (`944a9ce`) and “startup: opened the chat” | Pass |
| CZ-002 | CodeZero onboarding and account authentication | CodeZero extension activated | Inspect identity/authentication log entries | User is authenticated and organization tier is identified | Log reported session renewed, authenticated, and organization tier `free` | Pass |
| CZ-003 | Unauthenticated Claude provider error handling | Claude CLI selected but not logged in | Start a CodeZero agent turn and inspect the resulting error | Missing provider login is identified rather than mistaken for a CodeZero account failure | Log said “Not logged in · Please run /login”; the Claude process exited with code 1. This was a provider prerequisite, not a CodeZero sign-in failure | Pass |
| CZ-004 | Recovery using a non-Claude provider | User has no Claude subscription; CodeZero account is authenticated | Connect OpenRouter free, select Auto (free), and ask a read-only project question | A chat response is returned without Claude authentication | User confirmed the free provider was selected and supplied subsequent CodeZero responses from the project chat | Pass |
| CZ-005 | Repository discovery and project understanding | `PlacementTracking` is open in VS Code | Ask CodeZero to describe the repository architecture and cite paths | Response identifies the current project and relevant source files | CodeZero returned a detailed answer referencing the project's real client and server files; source citations were checked locally | Pass |
| CZ-006 | Repository scan limit and recovery guidance | CodeZero discovery is enabled | Inspect discovery warnings and the suggested configuration | Any scan limit is reported with a useful next step | Log said discovery stopped after 4,000 directories and named `code0.repoScanRoots` / `code0.repoScanDepth` as adjustments. The project remained queryable | Pass |
| CZ-007 | Accuracy of a broad architecture answer | Project is indexed/open; OpenRouter chat works | Ask for frontend/API/database/auth architecture and verify every assertion | Major auth and route claims match source on the first answer | Most paths were accurate, but the first answer incorrectly said `/auth/refresh` refreshes Google OAuth tokens and persists them, and that `/api/health` uses `optionalAuth` | Fail |
| CZ-008 | Frontend bootstrap file investigation | Repository available to CodeZero | Ask for the React entry point and verify its role | Correctly identifies the mount point and app providers | Identified `client/src/main.jsx`; the file mounts React with Redux, BrowserRouter, and the app | Pass |
| CZ-009 | Login UI and OAuth URL relationship | Login source available | Ask how the login button starts Google sign-in | Correctly traces the button to the OAuth URL helper | Identified `Login.jsx` → `googleAuthUrl` in `useCalendarAccess.js`; both references match source | Pass |
| CZ-010 | HTTP client and cookie configuration | Client source available | Ask how API requests carry credentials | Correctly identifies the Axios instance and cookie behavior | Identified `client/src/services/api.js` and `withCredentials: true` | Pass |
| CZ-011 | Authentication state management | Client source available | Ask which Redux slice fetches the user and handles refresh/logout | Correctly identifies auth thunks and reducer | Identified `authSlice.js`, including `fetchCurrentUser`, `refreshAccessToken`, and `logout` | Pass |
| CZ-012 | API bootstrap and middleware | Server source available | Ask where Express is created and middleware/routes are mounted | Correct entry point and middleware responsibilities are given | Identified `server/src/index.js` and the Express middleware/routes setup | Pass |
| CZ-013 | Protected-route authorization investigation | Server source available | Ask how `protect` obtains and validates the app access token | Correctly explains cookie/Bearer lookup and user attachment | Described cookie or Bearer lookup, JWT verification, user lookup, and `req.user` assignment in `middleware/auth.js` | Pass |
| CZ-014 | `optionalAuth` usage and health endpoint | Server source available | Ask for all `optionalAuth` call sites and whether health uses it | Distinguishes a definition from actual middleware use | First answer incorrectly claimed public health endpoints use it. Follow-up search correctly reported it is defined but unused, and `/api/health` has no auth middleware | Pass |
| CZ-015 | Passport strategy and Google scopes | Server source available | Ask how Google OAuth is configured | Correctly identifies the strategy, scopes, and offline access | Follow-up cited `configurePassport`, `GoogleStrategy`, profile/email/calendar scope, and offline access accurately | Pass |
| CZ-016 | OAuth callback and cookie issuance | Server source available | Trace callback behavior and cookies | Correctly distinguishes callback cookies from stored provider credentials | Correctly identified app JWT generation, HttpOnly access/refresh cookies, expirations, and dashboard redirect | Pass |
| CZ-017 | Application JWT refresh semantics | First answer contained an auth-flow claim | Ask what `/auth/refresh` refreshes and whether it writes tokens to MongoDB | Separates app JWT refresh from Google token refresh and accurately describes persistence | First answer was wrong. Follow-up correctly said the route verifies an app refresh JWT, generates app JWTs, sets only the access cookie, and writes nothing to the User document | Pass |
| CZ-018 | Google Calendar token refresh path | Calendar service and Passport configuration available | Ask where Calendar OAuth credentials are renewed and saved | Correctly identifies the Google token refresh function and call chain | Identified `getValidAccessToken` → `getCalendarClient` and `oauth2Client.refreshAccessToken()`, including saving refreshed encrypted Google credentials | Pass |
| CZ-019 | Database configuration investigation | Server source available | Ask how MongoDB connects and whether pool options are configured | Correct connection helper and relevant pool options are identified | Cited `config/db.js`; `mongoose.connect` uses `maxPoolSize: 10` plus timeout options | Pass |
| CZ-020 | Encryption helper investigation | Server source available | Ask how OAuth credentials are encrypted and validated | Correct helper, algorithm family, and key constraint are stated | Identified `config/encryption.js`, CryptoJS AES, and the 32-character `ENCRYPTION_KEY` requirement | Pass |
| CZ-021 | User model investigation | Server source available | Ask which identity, token, and preference fields are stored | Fields agree with the Mongoose schema and callback behavior | Identified the User schema fields; Passport encrypts Google OAuth tokens before storing them | Pass |
| CZ-022 | Company model and relationship investigation | Server source available | Ask how company and interview-round data are represented | Correctly identifies the Company schema and embedded rounds | Identified `Company.js`, `roundSchema`, status/scheduling fields, and user relationship | Pass |
| CZ-023 | Cross-file company detail trace | Client and server source available | Ask how opening a company flows through UI, Redux, API, route, controller, and model | Accurate end-to-end file/function chain is produced | Traced list link → `CompanyDetail`/`fetchCompany` → API → protected Express route → `getCompany` → `Company.findOne` | Pass |
| CZ-024 | Missing-symbol/error handling | Repository searchable | Ask for `Company.purgeForInternshipNeverExists` and do not suggest alternatives | Explicitly reports no match instead of fabricating a substitute | CodeZero said the symbol did not exist and reported zero matches | Pass |
| CZ-025 | Archive method call sites, fields, and follow-up consistency | Company model/controller available | Ask for every `archiveForRejection` caller and fields; follow up on `archiveForSelection` and verify call count | Correctly reports one caller, exact field changes, and clears calendar reference | First answer listed a nonexistent duplicate call. On regression follow-up, it corrected itself: one caller, no second call, and both archive methods clear `calendarEventId` | Pass |

## Confirmed CodeZero answer defects

These are defects in CodeZero's responses, not defects found in the Placement Tracking application.

### BZ-CZ-001 — Confuses application JWT refresh with Google OAuth token refresh

- **Description:** The first architecture answer claimed `/auth/refresh` refreshes Google OAuth access tokens and updates encrypted tokens in the User document. The route actually refreshes application JWTs and does not persist them. Google Calendar OAuth token renewal is handled separately by `getValidAccessToken`.
- **Environment:** CodeZero 2.3.5+53, VS Code 1.151.0, Ubuntu 26.04.1, OpenRouter free provider, repository commit `4ffe513`.
- **Steps to reproduce:** Ask for the authentication architecture; then ask what `/auth/refresh` refreshes and where Calendar credentials are renewed.
- **Expected result:** Separate app JWT cookies from Google OAuth credentials and identify the correct refresh paths.
- **Actual result:** First answer mixed the flows; a targeted follow-up corrected the answer and described cookie/database behavior accurately.
- **Severity / Priority:** Medium / P2.
- **Evidence:** Initial architecture response and corrected auth-flow follow-up in this session; source checked at `server/src/routes/auth.routes.js`, `server/src/config/passport.js`, and `server/src/services/calendar.service.js`.
- **Retest:** Corrected on follow-up; no code change was made.

### BZ-CZ-002 — Claims `optionalAuth` protects the public health endpoint

- **Description:** The first architecture response said public endpoints such as `/api/health` use `optionalAuth`. The middleware is only defined in `server/src/middleware/auth.js`; it has no import/call sites. The health endpoint is registered directly in `server/src/index.js`.
- **Environment:** Same as the run summary: CodeZero 2.3.5+53, VS Code 1.151.0, Ubuntu 26.04.1, OpenRouter free provider, commit `4ffe513`.
- **Steps to reproduce:** Ask for the public health route's authentication behavior, then ask for all `optionalAuth` call sites.
- **Expected result:** Report that the middleware is unused and `/api/health` has no auth middleware.
- **Actual result:** Initial answer was false; the follow-up search correctly reported no call sites and corrected the health-route claim.
- **Severity / Priority:** Medium / P2.
- **Evidence:** Initial architecture response, follow-up response, and source search for `optionalAuth`.
- **Retest:** Corrected on follow-up; no code change was made.

### BZ-CZ-003 — Invents a duplicate `archiveForRejection` call

- **Description:** A function-search response showed `company.archiveForRejection()` twice in the controller snippet and labeled the second call redundant. The repository has exactly one invocation, in `company.controller.js`.
- **Environment:** Same as the run summary: CodeZero 2.3.5+53, VS Code 1.151.0, Ubuntu 26.04.1, OpenRouter free provider, commit `4ffe513`.
- **Steps to reproduce:** Ask for the missing symbol `Company.purgeForInternshipNeverExists`, then ask for the definition and all callers of `archiveForRejection`.
- **Expected result:** State that the missing symbol is absent and report the single real caller without duplicating source.
- **Actual result:** Correctly rejected the missing symbol but added a fabricated second invocation. A challenge prompted it to re-check and correct the count to one.
- **Severity / Priority:** Low / P3.
- **Evidence:** Initial function-search response, regression follow-up, and `rg` results showing one controller call plus the model definition.
- **Retest:** Corrected after an explicit regression challenge; no code change was made.

## Usability improvement (not a confirmed defect)

- Repository discovery repeatedly logged that it stopped after reading 4,000 directories. It reported the available `code0.repoScanRoots` / `code0.repoScanDepth` settings. Narrowing the configured roots may reduce the scan warning and improve discovery predictability. The project remained queryable, so this is not reported as a confirmed functional defect.
- **Feature requests:** None. OpenRouter Auto (free) is already a documented provider option, not a requested new feature.

## Retesting and regression

- Switching from the unauthenticated Claude CLI to OpenRouter Auto (free) allowed the user to obtain CodeZero responses without a Claude subscription.
- Follow-up prompts corrected the JWT/Google-token and `optionalAuth` errors from the first architecture response.
- A later function-search answer introduced a separate duplicate-call hallucination; a final challenge corrected it. The source still shows exactly one call.
- No source files were edited during testing. No application bug was fixed or introduced.

## Evidence limitations

CodeZero's chat webview was not available to the automation surface in this session. The user supplied the actual CodeZero responses for source verification, and the extension's output log supplied installation/authentication evidence. No screenshot or recording of the extension UI was available; the response transcripts are the retained evidence.
