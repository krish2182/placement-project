# ⚡ Placement Nexus Command Matrix ⚡

An enterprise-grade, full-stack placement drive and candidate eligibility management system. Built with a responsive "cyber-grid" dark-mode UI, real-time matching engines, and robust administrative database controls.

---

## 🚀 Features

### 🖥️ Cyber-Grid Dashboards
* **Admin Portal:** Centralized command center to configure placement drives, filter student metrics, and manage relational database controls.
* **Student Portal:** Personalized dashboard allowing students to track their eligibility status and enroll in active placement drives in real-time.

### ⚙️ Core Architecture
* **Real-Time Matching Engine:** Automatically parses and evaluates student profiles against corporate eligibility criteria.
* **Security & Auditing:** Comprehensive input validation, secure route handling, and timestamped audit logging for full administrative transparency.
* **Responsive Dark-Mode:** A sleek, high-contrast grid UI optimized for seamless cross-device performance.

---

## 🛠️ Tech Stack

* **Frontend:** React (Vite), Tailwind CSS (or your CSS framework)
* **Backend:** Node.js, Express.js
* **Database:** MySQL

---

## 📂 Project Structure

```text
placement-nexus-command-matrix/
├── backend/
│   ├── config/          # Database connections
│   ├── controllers/     # Matching logic, drive management, auth
│   ├── models/          # MySQL schemas / queries
│   ├── routes/          # API endpoints (Admin & Student separation)
│   └── server.js        # App entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Cyber-grid UI components
│   │   ├── pages/       # Admin Dashboard, Student Dashboard, Login
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md