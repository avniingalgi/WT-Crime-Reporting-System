# 🛡️ CrimeGuard — Online Crime Reporting System

> **CrimeGuard** is a modern, responsive, full-stack crime reporting and case management web application built with **React + Vite** for the frontend, **PHP** for the REST API backend, and **MySQL** for the database.

---

## 👥 3 Core Participants (Roles)

The system is focused strictly on the **3 primary participants** involved in community safety and law enforcement:

| Role | Responsibility | Demo Account |
|---|---|---|
| 👤 **Citizen** | Lodges incident complaints, uploads optional evidence, tracks case status transparently via unique Reference IDs, and can report anonymously. | `citizen.john@example.com`<br>*(Pass: `Password@123`)* |
| 👮 **Police Officer** | Reviews assigned investigations, manages active case files, updates status milestones, and records timestamped investigation notes. | `officer.sharma@crimeguard.org`<br>*(Pass: `Password@123`)* |
| 🏢 **Station Supervisor** | Commands the precinct, monitors incoming unassigned complaints, reviews officer workloads, and designates cases to investigating officers. | `supervisor.central@crimeguard.org`<br>*(Pass: `Password@123`)* |

> 💡 **Tip:** On the **Sign In** page, you can use the **1-Click Demo Login** buttons to switch between Citizen, Officer, and Supervisor views instantly.

---

## 🚀 How to Run the Project

### Prerequisites
- **Node.js** (v18+)
- **XAMPP** (with PHP 8.2 and MySQL)

### Step 1: Start MySQL in XAMPP
1. Open **XAMPP Control Panel**.
2. Click **Start** next to **MySQL** (status turns green).

### Step 2: Import the Database (One-time)
- Open phpMyAdmin (`http://localhost/phpmyadmin`)
- Create database `crimeguard_db`
- Import `database/schema.sql` followed by `database/seed.sql`
- *(Alternatively, open `http://localhost:8000/setup.php` and click "Run Setup")*

### Step 3: Start the Backend (PHP)
Open a terminal in `d:\WT cp` and run:
```powershell
C:\xampp\php\php.exe -S localhost:8000 backend/router.php
```
*(Or run `npm.cmd run dev:php`)*

### Step 4: Start the Frontend (React + Vite)
Open a second terminal in `d:\WT cp` and run:
```powershell
npm.cmd run dev
```

### Step 5: Open in Browser
Visit:
```
http://localhost:5173
```
*(or http://localhost:5175 if 5173 is in use)*

---

## ✨ Minimal & User-Friendly Design Highlights

- **Streamlined Navigation**: Clean sidebars with only essential, relevant links for each role.
- **Intuitive 3-Step Report Form**: Category & Location ➔ Description & Evidence ➔ Review & Submit.
- **Clean Dashboards**: Spacious 3-metric overview cards, clear recent case list, and zero visual clutter.
- **1-Click Role Switcher**: Top header allows instant switching between all 3 roles without relogging.
- **Offline Demo Mode**: Built-in fallback seed data ensures the interface works even when MySQL is not connected.
