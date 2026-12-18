# Placement Tracker - Complete Setup Guide

## Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Google Cloud Console account

---

## 1. Google Cloud Console Setup

### Create OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing: "Placement Tracker"
3. Enable APIs:
   - **Google Calendar API** (required for calendar sync)
4. Go to **APIs & Services → Credentials**
5. Click **Create Credentials → OAuth Client ID**
   - Application type: **Web application**
   - Name: "Placement Tracker Web"
   - Authorized JavaScript origins:
     - `http://localhost:5173`
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback`
6. Save and copy **Client ID** and **Client Secret**

### Configure OAuth Consent Screen
1. Go to **APIs & Services → OAuth Consent Screen**
2. User Type: **External**
3. App name: "Placement Tracker"
4. User support email: your email
5. Scopes: Add these:
   - `.../auth/userinfo.profile`
   - `.../auth/userinfo.email`
   - `https://www.googleapis.com/auth/calendar.events`
6. Test users: Add your Google email
5. Save

---

## 2. MongoDB Setup

### Option A: Local MongoDB
```bash
# Install MongoDB Community Edition
# macOS: brew install mongodb-community
# Ubuntu: follow official docs
# Windows: download installer

# Start MongoDB
mongod --dbpath /path/to/data/db
```

### Option B: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free cluster (M0)
3. Create database user with password
4. Whitelist IP: `0.0.0.0/0` (or your IP)
5. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/placement-tracker`

---

## 3. Generate Secrets

```bash
# Generate 32+ character secrets (run in terminal)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Run 3 times for: JWT_SECRET, JWT_REFRESH_SECRET, SESSION_SECRET

# Generate exactly 32 chars for encryption
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

---

## 4. Configure Environment Files

### Server
```bash
cd /media/windows_drive/PlacementTracking/server
cp .env.example .env
```

Edit `.env` with your values:
```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB (use your connection string)
MONGODB_URI=mongodb://localhost:27017/placement-tracker
# OR for Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/placement-tracker

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# JWT Secrets (32+ chars each)
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Session
SESSION_SECRET=your_session_secret_here

# Client URL
CLIENT_URL=http://localhost:5173

# Encryption Key (EXACTLY 32 chars)
ENCRYPTION_KEY=your_32_char_key_here
```

### Client
```bash
cd /media/windows_drive/PlacementTracking/client
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

---

## 5. Install & Run

### Install Dependencies
```bash
# Server
cd /media/windows_drive/PlacementTracking/server
npm install

# Client
cd /media/windows_drive/PlacementTracking/client
npm install
```

### Start Development Servers

**Terminal 1 - Backend:**
```bash
cd /media/windows_drive/PlacementTracking/server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd /media/windows_drive/PlacementTracking/client
npm run dev
# Client runs on http://localhost:5173
```

---

## 6. Verify Setup

1. Open `http://localhost:5173`
2. Click "Continue with Google"
3. Sign in with your test user email
4. Allow calendar permissions
5. You should land on `/dashboard`

### Test Calendar Sync
1. Go to **Companies → Add Company**
2. Fill in:
   - Name: "Test Company"
   - Type: "On Campus"
   - Drive Date: tomorrow
   - Drive Time: "10:00"
3. Save
4. Check Google Calendar - should see "Placement Drive: Test Company" with 1-day and 1-hour reminders

---

## 7. Production Deployment (Optional)

### Build Client
```bash
cd client && npm run build
# Output in client/dist/
```

### Environment for Production
- Set `NODE_ENV=production`
- Update `CLIENT_URL` to your domain
- Update `GOOGLE_CALLBACK_URL` to your domain
- Use secure cookies (HTTPS required)

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Redirect URI mismatch" | Check Google Console redirect URI exactly matches `.env` |
| "Invalid encryption key" | Must be exactly 32 characters |
| Calendar events not creating | Verify Calendar API enabled and scope granted |
| MongoDB connection failed | Check URI, network access, user permissions |
| Token refresh fails | Ensure `GOOGLE_CLIENT_SECRET` is correct |

---

## Quick Reference

```
Project Root: /media/windows_drive/PlacementTracking
├── server/          # Express API (port 5000)
│   ├── .env         # Server config
│   └── src/
├── client/          # React app (port 5173)
│   ├── .env         # Client config
│   └── src/
├── handoff.md       # Project documentation
└── SETUP.md         # This file
```