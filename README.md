<div align="center">

# 🎯 Placement Tracking

### Track every application, interview and offer — all in one place.

A full-stack web application that helps students and placement cells manage the entire campus recruitment journey, from the first application to the final offer letter.

<br/>

![Status](https://img.shields.io/badge/status-active-success?style=for-the-badge)
![Architecture](https://img.shields.io/badge/architecture-client%20%2F%20server-blueviolet?style=for-the-badge)

<br/>

[✨ Features](#-features) •
[🛠 Tech Stack](#-tech-stack) •
[🚀 Getting Started](#-getting-started) •
[📁 Project Structure](#-project-structure) •
[🤝 Contributing](#-contributing)

</div>

---

## 📖 About The Project

Campus placements are chaotic: spreadsheets, scattered emails, missed deadlines and no clear picture of where each candidate stands. **Placement Tracking** replaces that chaos with a single, organised dashboard.

> 💡 Know exactly **who applied where**, **which round they are in**, and **what happened next** — without digging through a single spreadsheet.

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 📝 | **Application Tracking** | Record every company a student applies to and follow its status |
| 🏢 | **Company Management** | Keep company details, roles, packages and eligibility in one place |
| 🔄 | **Round-wise Progress** | Track aptitude, technical, HR and other rounds as they happen |
| 🏆 | **Offers & Outcomes** | Capture selections, offers and final placement results |
| 📊 | **Dashboard & Insights** | See placement statistics at a glance |
| 🔐 | **Secure Access** | Authenticated access to protect student data |

> ⚠️ *Edit this table so it matches exactly what your app does.*

---

## 🛠 Tech Stack

**Client** (`/client`)

![Frontend](https://img.shields.io/badge/Frontend-add_your_framework-1f6feb?style=flat-square&logo=react&logoColor=white)

**Server** (`/server`)

![Backend](https://img.shields.io/badge/Backend-add_your_framework-2ea44f?style=flat-square&logo=node.js&logoColor=white)

**Database**

![Database](https://img.shields.io/badge/Database-add_your_database-f0883e?style=flat-square&logo=databricks&logoColor=white)

> ⚠️ *Replace the badges above with your real stack. Example: `https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB`*

---

## 🚀 Getting Started

### Prerequisites

Make sure you have these installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)
- Your database of choice, running locally or in the cloud

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/atharvadk/PlacementTracking.git
cd PlacementTracking
```

**2. Set up the server**

```bash
cd server
npm install
```

Create a `.env` file inside `server/` and add your configuration:

```env
PORT=5000
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_secret_key
```

Start the server:

```bash
npm start
```

**3. Set up the client**

Open a new terminal:

```bash
cd client
npm install
npm start
```

**4. Open the app**

Visit **http://localhost:3000** in your browser. 🎉

> 📘 For detailed, step-by-step instructions, see [SETUP.md](./SETUP.md).

---

## 📁 Project Structure

```
PlacementTracking/
├── 📂 client/        # Frontend application (UI)
├── 📂 server/        # Backend API and business logic
├── 📄 SETUP.md       # Detailed setup guide
├── 📄 handoff.md     # Project handoff notes
└── 📄 README.md      # You are here
```

---

## 🗺 Roadmap

- [x] Core application tracking
- [x] Client / server architecture
- [ ] Email notifications for upcoming rounds
- [ ] Analytics and placement reports
- [ ] Export data to Excel / PDF
- [ ] Role-based access (student / admin)

---

## 🤝 Contributing

Contributions make the open-source community amazing. Any contribution you make is **greatly appreciated**.

1. Fork the project
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m "Add some AmazingFeature"`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

---

## 👤 Author

**Atharva**

[![GitHub](https://img.shields.io/badge/GitHub-atharvadk-181717?style=for-the-badge&logo=github)](https://github.com/atharvadk)

---

<div align="center">

### ⭐ If you found this project useful, please give it a star!

Made with ❤️ for smoother campus placements

</div>