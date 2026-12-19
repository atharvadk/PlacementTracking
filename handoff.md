# Placement Tracker - Handoff Document

## ✅ Completed Tasks

### Commit 1: Project Initialization & Backend Foundation (97deab0)
- [x] Git repository initialized
- [x] Express server with MongoDB/Mongoose setup
- [x] Google OAuth 2.0 configuration with Passport.js
- [x] JWT authentication with access/refresh tokens
- [x] Database models: User, Company (with embedded Rounds)
- [x] Smart data archival for rejected/selected drives
- [x] Google Calendar service (create, update, delete events)
- [x] API routes: auth, companies, dashboard, calendar
- [x] Validation middleware with express-validator
- [x] Error handling and async catch wrapper

### Commit 2: Frontend Foundation & Core Pages (c15b9f4)
- [x] React 18 + Vite + Tailwind CSS + Headless UI setup
- [x] Redux Toolkit store with hooks (auth, companies, dashboard, ui slices)
- [x] API service with axios interceptors for token refresh
- [x] Authentication flow: Login page with Google OAuth, protected routes
- [x] Layout: Responsive sidebar, header with user menu, mobile drawer
- [x] Dashboard: Stats cards, upcoming drives, recent activity
- [x] Companies: List with search, filters, pagination, delete confirmation
- [x] Add Company: Form with validation (name, type, portal URL, optional date/time)
- [x] Company Detail: View/edit details, round management (add/edit/delete, status change)
- [x] Calendar View: Monthly calendar with events, upcoming drives list
- [x] Settings: Profile, timezone, portal URL, calendar sync info, privacy details
- [x] Utility functions: date formatting, status badges, relative time

### Commit 3: Build Fixes & Verification (da21ffe)
- [x] Fixed TypeScript types in store/index.js (removed from .js file)
- [x] Fixed redux hooks to use plain useDispatch/useSelector
- [x] Fixed syntax error in Settings.jsx (missing closing tag)
- [x] Fixed template literal escaping in Settings.jsx
- [x] Fixed duplicate onClick in Layout.jsx NavLink
- [x] Fixed .forEach to .map in CalendarView.jsx for JSX
- [x] Fixed import paths in Redux slices (../../../services/api)
- [x] Fixed ExternalLinkIcon to ArrowTopRightOnSquareIcon
- [x] Fixed fetchUpcomingDrives import from correct slice
- [x] Verified client production build succeeds
- [x] Verified server syntax is valid
- [x] Dependencies installed for both server and client

### Commit 4: Runtime Fixes & Error Handling (63276fe, c99f461, c118ce5)
- [x] Excluded auth routes from rate limiter (prevents "too many requests" on OAuth)
- [x] Fixed ENCRYPTION_KEY validation to load after dotenv
- [x] Specified `placement_tracker` database in MongoDB URI
- [x] Fixed infinite auth refresh loop by skipping retry for /auth/* endpoints
- [x] Added AuthErrorHandler component with toast notifications
- [x] Proper error handling for auth failures (redirects to login)

### Current Worktree: Calendar, Companies, and Settings Runtime Fixes
- [x] Companies requests omit empty `status` and `type` filters. The backend's `.optional().isIn(...)` validation rejects empty strings; valid filters and the backend validation rules are unchanged.
- [x] Calendar fetch errors are displayed as readable messages, and temporary debug logging was removed.
- [x] Calendar event modal content is rendered only when an event is selected, preventing a null `selectedEvent.events` access on initial render.
- [x] Imported the missing `ClockIcon` used by Settings.
- [x] Verified the client production build and React Hooks rules check.
- [x] Reproduced the Companies validation failures for blank `status`/`type`; verified valid calendar and normalized Companies query parameters pass. Verified the thunk preserves filters and Redux response handling with a mocked adapter.
- [ ] Manually verify Calendar navigation, event grouping/modal, Settings rendering, and authenticated Companies requests in the running app. These flows were not browser-tested; no local app server/database was available during validation.

### Current Worktree: Packages, Previous Drives, and Responsive Sidebar
- [x] Removed the portal URL field from Add Company; added optional non-negative numeric `packageLpa` to company creation, editing, validation, storage, and list display.
- [x] Added a Previous Companies sidebar route showing both rejected and selected drives, with user-scoped filtering and pagination.
- [x] Separated the mobile navigation drawer from desktop sidebar collapse, corrected desktop content offsets and widths, and replaced the refresh icon with directional collapse/expand icons.
- [x] Verified client build, package validation and serialization, archived Mongo query construction, desktop/mobile sidebar behavior, mobile overflow, and Settings rendering using mocked API responses.
- [ ] Verify company creation and archived-drive results against the live authenticated backend/database.

### Current Worktree: Calendar Access and Account UX
- [x] Changed College Portal to an external link so it no longer shares Settings' active route; renamed Settings navigation/page to About & Integrations.
- [x] Added Calendar connection status, a revoke action, and a reconnect link. Revocation invalidates the app's Google authorization while keeping the Placement Tracker session active.
- [x] Added frontend date-entry guards and backend enforcement: dated company creation and drive-date changes require working Calendar access; the server syncs before saving a new dated company.
- [x] Added authenticated Calendar access status/revoke endpoints, credential refresh/reload handling, and invalid-token cleanup.
- [x] Preserve Calendar event deletion when archiving a company by removing its event before the archive method clears the event ID.
- [x] Added a standard profile icon fallback for missing or failed Google profile photos, and preserve the stored photo if Google omits one during OAuth.
- [x] Verified the client production build, targeted React Hooks rules, and backend JavaScript syntax. Focused controller tests confirm active list filters and nullable update fields validate, disconnected date create/change requests return `CALENDAR_ACCESS_REQUIRED` without saving, and package-only changes still save.
- [x] Verified disconnected access status, local credential clearing, the coded Calendar-access-required response, and archive-time event removal ordering with mocked User/Company records.
- [ ] Manually verify live Google OAuth consent/revocation/reconnect, connected Calendar event sync, and Google profile-photo loading with real credentials.
- [ ] Verify the account navigation and Calendar-access UI in the authenticated app; browser testing was unavailable because the local frontend/API origins did not share the configured CORS origin.

### Current Worktree: Login and Dashboard Visual Refresh
- [x] Kept the DM Sans and DM Serif Display fonts; the earlier color treatment has been superseded by the Slate & Teal theme below.
- [x] Reworked Google sign-in into a responsive split layout with product-specific copy and a clear OAuth action, without invented testimonials or unsupported policy links.
- [x] Replaced the dashboard's generic stat-card grid with a compact selectable week calendar, selected-day drive links, a placement summary, and recent application rows.
- [x] Added loading/error/empty states for scheduled drives and dashboard stats; removed duplicate dashboard data fetches.
- [x] Fixed mobile drawer close actions to dispatch the Redux action.
- [x] Built the client and checked the login/dashboard in a browser using a local mock API: selecting a date showed its drive, empty dates showed the empty state, mobile navigation opened/closed, and 390px layout had no horizontal overflow.
- [ ] Verify appearance and real Calendar data in the authenticated production-like environment.

### Current Worktree: Calendar Viewport and Mobile Drawer
- [x] Sized the monthly calendar to the available viewport height and divided the grid into six equal week rows, avoiding width-driven oversized day cells.
- [x] Kept mobile calendar cells compact with a drive count while retaining full company labels and the event-details modal on wider screens.
- [x] Added an opaque surface to the mobile/tablet drawer and reduced the backdrop dimming so navigation remains readable over the page.
- [x] Removed click propagation blocking from calendar event labels so selecting a visible drive opens its date's details modal.
- [x] Browser-verified with mocked API data: calendar fits at 1280x800 desktop, 390x844 phone, and 820x1024 tablet; month navigation and a two-drive modal work; drawer surface and navigation are visible at phone/tablet sizes without horizontal overflow.
- [ ] Verify the calendar and drawer on real devices, with the user's active theme and live company data.

### Current Worktree: Slate & Teal Theme
- [x] Set the light palette to a `#F2F5F8` canvas and white cards; set dark mode to `#0B1015` canvas and `#121820` cards.
- [x] Set the teal accent to `#0F766E` in light mode and `#14B8A6` in dark mode, reserved for the PT mark, active navigation, selected dashboard date, and Add Company actions.
- [x] Added subtle slate borders and ambient card shadows; kept the existing DM Sans and DM Serif Display fonts.
- [x] Updated About & Integrations with the same display heading, layered section headers, canvas-tinted inset panels, and neutral status treatments; no teal accent is used on that page.
- [x] Kept a theme toggle on login and in the application header; first visit defaults to light regardless of OS preference, while explicit choices persist.
- [x] Production build passes. Browser checks confirmed the exact light/dark canvas, card, and teal values; light is the first-run mode with OS dark enabled; a dark choice persists after reload; and the 390px login view has no horizontal overflow.
- [x] Key text/accent contrast pairs meet WCAG AA: light teal button 5.47:1, dark teal button 7.68:1, and muted slate text on each canvas 4.69:1 light / 7.45:1 dark.
- [ ] Verify all authenticated pages in both themes with live API access; the local API CORS allowlist currently prevents testing from an alternate preview port.

## 📋 In Progress
- [ ] Test end-to-end flow with live Google OAuth (login → add company → Calendar sync and revoke/reconnect)

## 🏗️ Architecture Decisions
- **Auth**: Google OAuth only (no email/password)
- **State Management**: Redux Toolkit
- **UI Framework**: Tailwind CSS + Headless UI
- **Calendar Sync**: One-way (App → Google Calendar)
- **Data Retention**: Minimal for rejected drives (only final status)
- **Timezone**: Default Asia/Kolkata (IST)

## ❌ Errors & Solutions
| Error | Solution |
|-------|----------|
| Git dubious ownership | Added safe.directory config |
| TypeScript types in .js file | Removed export type statements |
| Duplicate onClick in NavLink | Combined into single handler |
| .forEach in JSX | Changed to .map |
| Wrong import paths | Fixed to ../../../services/api |
| Missing heroicon | Replaced ExternalLinkIcon with ArrowTopRightOnSquareIcon |
| fetchUpcomingDrives not exported | Imported from companiesSlice instead |
| Rate limiter blocking OAuth | Skip /api/auth/* routes in limiter |
| ENCRYPTION_KEY validation too early | Lazy-load validation in encrypt/decrypt |
| Wrong MongoDB database | Added `/placement_tracker` to URI |
| Infinite 401 refresh loop | Skip retry for all /auth/* endpoints |
| No UI error feedback | Added AuthErrorHandler with toast notifications |
| Companies GET validation failed with blank filters | Omit empty `status`/`type` query parameters in the companies thunk; keep backend validation strict |
| Calendar modal read `events` from null selection | Render modal content only when an event is selected |
| Settings crashed with `ClockIcon is not defined` | Import `ClockIcon` in Settings.jsx |
| Reported Calendar hook-order warning | Checked-out CalendarView hooks are unconditional and precede the loading return. The reported source line did not match the checked-out file; confirm with a clean client reload if it recurs. |
| Drive date submitted without working Calendar access | Check access in the client and enforce it in the server before persisting a dated create or schedule change |
| College Portal and Settings both highlighted | Render College Portal as an external anchor, not a route link |
| Missing or broken Google profile photo | Use a shared UserAvatar with a standard icon fallback; keep the prior stored photo when Google returns no photo |
| Calendar grid exceeded viewport height and mobile drawer was hard to read | Use viewport-bounded calendar rows and give the drawer an opaque surface with a lighter backdrop; allow drive-label clicks to open event details |

## 🚀 Next Steps
1. Test complete flow with live Google OAuth: login → add company/date → check Calendar sync → revoke and reconnect access

## 📦 Environment Variables Needed
### Server (.env)
```
MONGODB_URI=mongodb://localhost:27017/placement-tracker
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
JWT_SECRET=xxx (32+ chars)
JWT_REFRESH_SECRET=xxx (32+ chars)
SESSION_SECRET=xxx
CLIENT_URL=http://localhost:5173
ENCRYPTION_KEY=xxx (exactly 32 chars)
```

### Client (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=xxx
```

## 🔧 Development Commands
```bash
# Server
cd server
npm run dev      # Start with --watch
npm run lint     # Run ESLint

# Client
cd client
npm run dev      # Start Vite dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 📁 Git Commit History
```
c118ce5 fix: handle auth refresh loop and add error notifications
63276fe fix: exclude auth routes from rate limiter to prevent too many requests on Google OAuth
c99f461 fix: lazy-load ENCRYPTION_KEY validation to allow dotenv to load first
da21ffe fix: resolve build errors and verify production build
c15b9f4 feat: complete frontend with all core pages
a39a660 docs: add handoff.md with project tracking
97deab0 chore: initialize project structure with backend foundation
```