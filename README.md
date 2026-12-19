<div align="center">

# 🎯 Placement Tracking

### Track every application, interview and offer — all in one place.

A full-stack MERN web application that helps students and placement cells manage the entire campus recruitment journey, from the first application to the final offer letter, with Google sign-in and automatic Google Calendar reminders.

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Google Calendar](https://img.shields.io/badge/Google_Calendar-4285F4?style=for-the-badge&logo=googlecalendar&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

![Status](https://img.shields.io/badge/status-active-success?style=flat-square)
![Architecture](https://img.shields.io/badge/architecture-client%20%2F%20server-blueviolet?style=flat-square)

<br/>

[📖 About](#-about-the-project) •
[✨ Features](#-features) •
[🛠 Tech Stack](#-tech-stack) •
[🏗 Architecture](#-architecture) •
[🚀 Getting Started](#-local-setup-and-running) •
[🎬 Demo](#-demonstration) •
[🤖 AI Experience](#-ai-development-experience--codezero)

</div>

---

## 📖 About The Project

Campus placements are chaotic: spreadsheets, scattered emails, group-chat announcements, missed deadlines and no clear picture of where each candidate stands. **Placement Tracking** replaces that chaos with a single, organised dashboard.

> 💡 Know exactly **which companies are visiting**, **when each drive happens**, and **what happens next** — and get a reminder on Google Calendar before it starts.

### 🧩 Problem statement

During placement season, students juggle dozens of companies at once. Drive dates and times arrive over emails and chat groups, get copied into notes or spreadsheets, and are easy to miss or mix up. Company details, application progress and schedules end up scattered across different places, and nothing reminds the student before a drive begins.

Placement Tracking centralizes companies, applications and drive schedules in one place and syncs each drive to Google Calendar with automatic reminders, so the schedule lives where students already look every day. It is built for the campus placement workflow, not for job-board discovery.

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🔐 | **Google Sign-in** | Secure OAuth 2.0 login with a Google account, no passwords to manage |
| 🏢 | **Company Management** | Add companies with name, drive type (e.g. On Campus), drive date and drive time |
| 📝 | **Application Tracking** | Record every company a student applies to and follow its status |
| 🔄 | **Round-wise Progress** | Track aptitude, technical, HR and other rounds as they happen |
| 🏆 | **Offers & Outcomes** | Capture selections, offers and final placement results |
| 📅 | **Google Calendar Sync** | Every drive becomes a calendar event with **1-day** and **1-hour** reminders |
| 📊 | **Dashboard** | See your whole placement journey at a glance |
| 🛡 | **Secure by Design** | JWT access and refresh tokens, sessions and encryption of sensitive data |

### 📅 How the calendar sync works

```text
Add Company  ──►  Save drive date & time  ──►  Event created in Google Calendar
                                                "Placement Drive: <Company>"
                                                ⏰ reminder 1 day before
                                                ⏰ reminder 1 hour before
```

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| 🎨 Frontend | React, Vite, React Router |
| ⚙️ Backend | Node.js, Express.js |
| 🗄 Database | MongoDB (local or MongoDB Atlas) |
| 🔑 Authentication | Google OAuth 2.0, JWT access and refresh tokens, sessions |
| 🔌 Integrations | Google Calendar API |
| 🧰 Development | VS Code, Git, GitHub, CodeZero + Codex |

---

## 🏗 Architecture

Placement Tracking uses a client/server architecture. The React client talks to an Express REST API. The API handles Google authentication, applies access checks, stores data in MongoDB and creates calendar events through the Google Calendar API.

```mermaid
flowchart LR
    U[Student / Coordinator] --> F[React client :5173]
    F -->|REST API / JSON| R[Express API :5000]
    R --> A[Auth: Google OAuth, JWT, sessions]
    A --> H[Controllers and services]
    H --> DB[(MongoDB)]
    H --> G[Google Calendar API]
    A <--> O[Google OAuth]
```

---

## 📁 Repository Structure

```text
PlacementTracking/
├── 📂 client/        # React app (port 5173)
├── 📂 server/        # Express API (port 5000)
├── 📄 SETUP.md       # Complete setup guide
├── 📄 handoff.md     # Project handoff documentation
└── 📄 README.md      # You are here
```

- 📘 [Complete setup guide](SETUP.md)
- 📗 [Project handoff documentation](handoff.md)

---

## 🚀 Local Setup and Running

**Prerequisites:** Node.js 18+ with npm, Git, MongoDB (local or Atlas) and a Google Cloud Console account. The full walkthrough, including Google Cloud and MongoDB Atlas configuration, is in [SETUP.md](SETUP.md).

**1️⃣ Create Google OAuth credentials**

In Google Cloud Console, enable the **Google Calendar API** and create an **OAuth Client ID** (Web application) with:

- Authorized JavaScript origin: `http://localhost:5173`
- Authorized redirect URI: `http://localhost:5000/api/auth/google/callback`

Then add your Google email as a test user on the OAuth consent screen.

**2️⃣ Clone and install dependencies**

```bash
git clone https://github.com/atharvadk/PlacementTracking.git
cd PlacementTracking
npm --prefix server install
npm --prefix client install
```

**3️⃣ Generate the required secrets**

Run the first command three times for `JWT_SECRET`, `JWT_REFRESH_SECRET` and `SESSION_SECRET`, and the second once for `ENCRYPTION_KEY`.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

**4️⃣ Configure the environment files**

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in the values. Keep private values in the ignored files.

| Variable | Purpose |
|---|---|
| `PORT` | Express port, `5000` |
| `NODE_ENV` | Runtime environment, `development` |
| `MONGODB_URI` | MongoDB connection string, e.g. `mongodb://localhost:27017/placement-tracker` |
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |
| `GOOGLE_CALLBACK_URL` | `http://localhost:5000/api/auth/google/callback` |
| `JWT_SECRET` | Private access-token signing secret (32+ characters) |
| `JWT_REFRESH_SECRET` | Private refresh-token signing secret (32+ characters) |
| `JWT_EXPIRES_IN` | Access token lifetime, `7d` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime, `30d` |
| `SESSION_SECRET` | Session signing secret |
| `CLIENT_URL` | Trusted frontend origin, `http://localhost:5173` |
| `ENCRYPTION_KEY` | Encryption key, exactly 32 characters |
| `VITE_API_URL` | Client setting: `http://localhost:5000/api` |
| `VITE_GOOGLE_CLIENT_ID` | Client setting: the same OAuth client ID |

**5️⃣ Start both apps** (each in its own terminal, from the repository root)

```bash
npm --prefix server run dev
```

```bash
npm --prefix client run dev
```

**6️⃣ Open the app** at **http://localhost:5173** 🎉 (the API runs on `http://localhost:5000`).

---

## 🎬 Demonstration

**Demo flow:**

1. Open `http://localhost:5173` and choose **Continue with Google**.
2. Sign in with a registered test user and allow the calendar permission.
3. You land on the dashboard at `/dashboard`.
4. Go to **Companies → Add Company** and enter a name, the type **On Campus**, a drive date and a drive time such as 10:00.
5. Save the company.
6. Open Google Calendar and confirm that "Placement Drive: <Company>" was created with a 1-day and a 1-hour reminder.

### 📸 Screenshots

Place the captures in `docs/screenshots/` using the file names below.

| Dashboard | Add company |
|---|---|
| ![Dashboard](docs/dashboard.png) | ![Add company](docs/add-company.png) |
| Google Calendar | Active Drives |
| ![Google Calendar](docs/calender.png) | ![Active Drives](docs/active-drives.png) |

---

## 🧪 Testing

The application was verified with the end-to-end checks from the setup guide. Run both servers locally, then perform the following.

| Check | Expected result |
|---|---|
| Google sign-in with a test user | Redirected back to the app and landed on `/dashboard` |
| Calendar permission prompt | `calendar.events` scope granted |
| Add a company with a drive date and time | Company saved and listed |
| Google Calendar after saving | Event "Placement Drive: <Company>" with 1-day and 1-hour reminders |
| Production client build (`npm --prefix client run build`) | Build output generated in `client/dist/` |

### 🩺 Common problems

| Issue | Solution |
|---|---|
| Redirect URI mismatch | The Google Console redirect URI must exactly match `GOOGLE_CALLBACK_URL` |
| Invalid encryption key | `ENCRYPTION_KEY` must be exactly 32 characters |
| Calendar events not created | Verify the Calendar API is enabled and the scope was granted |
| MongoDB connection failed | Check the URI, network access and user permissions |
| Token refresh fails | Check that `GOOGLE_CLIENT_SECRET` is correct |

---

## 🤖 AI Development Experience — CodeZero

During Placement Tracking's development, I used the Frigga CodeZero VS Code extension with Codex as the AI provider for project initialization, integration work, documentation and repository preparation.

| Actual activity | How CodeZero helped | What I independently verified | Final outcome / evidence |
| :--- | :--- | :--- | :--- |
| Project initialization and client/server scaffolding | Established the React/Vite frontend, Express backend, MongoDB connection, environment configuration and the separation of `client/` and `server/`. | Installed dependencies locally, configured MongoDB and the environment files, and confirmed that both servers started on ports 5173 and 5000. | Established the application foundation and development configuration. |
| Google OAuth and Google Calendar integration | Helped implement Google sign-in, JWT and refresh-token handling, and automatic creation of calendar events with reminders for each drive. | Created the OAuth credentials and consent screen in Google Cloud Console myself, then signed in with a test user and checked that events and reminders appeared in Google Calendar. | Working Google sign-in and a calendar event with 1-day and 1-hour reminders for every saved drive. |
| Debugging configuration and authentication issues | Investigated redirect URI mismatches, encryption key length errors and token refresh failures, and documented the fixes. | Reproduced each issue, confirmed that the redirect URI, key length and client secret matched the configuration, and rechecked the sign-in flow. | Captured the fixes in the troubleshooting table of the setup guide. |
| Documentation and Git repository preparation | Assisted with writing `SETUP.md` and `handoff.md`, reviewing repository changes, checking ignored files and creating meaningful commits. | Reviewed the actual commit history and tracked files to ensure no credentials or `.env` files were exposed. | Prepared a structured, maintainable repository with setup and handoff documentation for public submission. |

---

## 🗺 Scope and Limitations

- Each deployment runs against one MongoDB database; Google sign-in is limited to the test users added on the OAuth consent screen until the app is verified by Google.
- Calendar sync creates events in the signed-in user's own Google Calendar and requires the Google Calendar API to be enabled.
- Drive reminders are standard Google Calendar notifications (1 day and 1 hour before); the app does not send its own emails or push messages.
- Local execution is the assessment target; public deployment is not required. Production use requires HTTPS, secure cookies and updated `CLIENT_URL` and `GOOGLE_CALLBACK_URL` values.

---

## 👤 Author

**Atharva**

[![GitHub](https://img.shields.io/badge/GitHub-atharvadk-181717?style=for-the-badge&logo=github)](https://github.com/atharvadk)

---

<div align="center">

### ⭐ If you found this project useful, please give it a star!

Made with ❤️ for smoother campus placements

</div>