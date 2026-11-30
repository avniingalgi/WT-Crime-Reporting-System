# CrimeGuard — Online Crime Reporting & Case Management System

> **“Report Safely. Track Transparently. Build Safer Communities.”**  
> Developed for Academic Web Technology Project.

---

## 1. Project Overview

**CrimeGuard** is a responsive full-stack public safety and law enforcement case management platform. It transforms manual, fragmented police complaint filing into a secure, cryptographic, and role-based digital workflow.

The platform balances **citizen privacy and accessibility** with **stringent departmental access control and accountability**. Citizens can submit formal reports or anonymous tips, receive an unpredictable case reference ID, and track investigation milestones without exposing sensitive detective notes or evidence. Department personnel (Officers, Station Supervisors, and System Administrators) utilize dedicated command portals for evidence logging, supervisor triage, officer workload analytics, and compliance audits.

---

## 2. Technology Stack

### Frontend:
- **React 19 & Vite**: Ultra-fast component rendering and developer workflow.
- **Tailwind CSS**: Custom modern public-safety design system (deep navy, slate, police blue, cyan accents, and urgent alert colors).
- **React Router DOM v7**: Role-based client routing, route guards, and deep-linkable URLs.
- **Lucide React**: Crisp vector icons.
- **Recharts**: Responsive data visualizations (intake trends, category volume, officer caseload, resolution trends).
- **Axios**: HTTP client with base configuration, CSRF header interceptor, and seamless offline demo fallback.
- **React Hook Form**: Form state management and client-side validation.

### Backend:
- **PHP 8.2 REST API**: Modular REST endpoints with clean JSON response formatting.
- **MySQL / MariaDB**: Relational database with InnoDB, foreign keys, cascading constraints, and indexes.
- **PDO Prepared Statements**: 100% parameterization against SQL injection.
- **Bcrypt Password Hashing**: `password_hash()` and `password_verify()` with default cost factor.
- **Session-Based Authentication**: Secure cookie parameters (`HttpOnly`, `SameSite=Lax`, lifetime management).
- **CSRF Protection**: Token generation and validation on state-changing requests (`POST`, `PUT`, `DELETE`).
- **File Upload Security**: Strict MIME-type checking, server-side filename hashing, file size limits (20MB), and non-executable storage (`.htaccess`).

---

## 3. Four Distinct User Roles & Permissions

| Role | Default Demo Account | Password | Scope & Permitted Actions |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen.john@example.com` | `Citizen@123` | File crime reports (authenticated or anonymous), track cases by Reference ID, view public progression timeline, receive notifications, update profile. |
| **Police Officer** | `officer.sharma@crimeguard.org` | `Officer@123` | View assigned case dockets, transition case statuses, add confidential timestamped investigation notes, manage actionable task checklists, log evidence metadata. |
| **Police Station Supervisor** | `supervisor.central@crimeguard.org` | `Supervisor@123` | Precinct-wide case triage, assign/reassign cases to detectives, balance officer caseloads, view workload & category analytics, manage escalations. |
| **Administrator** | `admin@crimeguard.org` | `Admin@123` | System-wide governance, user provisioning & role management, precinct directory management, crime category configuration, security audit trail inspection. |

> **Security Note:** System Administrators are strictly prohibited from changing their own role or deactivating their own administrative account.

---

## 4. Database Architecture (12 Relational Tables)

The database schema is defined in [`database/schema.sql`](file:///d:/WT%20cp/database/schema.sql) and populated with rich demonstration records via [`database/seed.sql`](file:///d:/WT%20cp/database/seed.sql):

1. **`users`**: Core user accounts (name, email, password hash, phone, role, status, avatar).
2. **`police_stations`**: Jurisdictional precincts, division codes, addresses, contact details.
3. **`officer_profiles`**: Officer credentials, badge numbers, rank, specialization, station reference.
4. **`crime_categories`**: Incident types (Cybercrime, Burglary, Fraud, Assault, etc.) and severity levels.
5. **`crime_reports`**: Primary case filings with unique reference IDs (e.g., `CR-2026-08192`), date, time, location, landmark, narrative, witness info, and anonymous flag.
6. **`case_assignments`**: Supervisor assignments to officers, deadlines, assignment notes.
7. **`case_status_history`**: Audit trail of case state transitions with public citizen updates & internal remarks.
8. **`evidence_files`**: Uploaded photos, PDFs, CCTV videos, file metadata, and sensitivity flags.
9. **`investigation_notes`**: Confidential detective notes (action taken, forensic findings, witness interviews). Strictly hidden from citizens.
10. **`investigation_tasks`**: Actionable checklist items with due dates and completion states.
11. **`notifications`**: User notifications with read/unread tracking.
12. **`audit_logs`**: System audit trail (actor, action, entity, IP address, user agent, timestamp).

---

## 5. Prerequisites & Local Environment Setup

- **Node.js** (v18.0 or higher) and **npm**
- **XAMPP** (with Apache, PHP 8.2+, and MySQL / MariaDB) or standalone PHP & MySQL

---

## 6. Installation & Execution Guide

### Step 1: Install Frontend Dependencies
Open PowerShell or your terminal in the project directory:
```powershell
npm install
```

### Step 2: Database Setup

#### Option A: Automated Web / CLI Wizard (Recommended)
1. Ensure your MySQL server is running (e.g. Start MySQL in the XAMPP Control Panel).
2. Run the automated installer:
   ```powershell
   npm run setup:db
   ```
   Or visit the browser wizard once the PHP server is started:  
   `http://localhost:8000/setup.php`
3. Enter your MySQL credentials (default XAMPP user is `root` with no password). The wizard automatically executes `database/schema.sql` and `database/seed.sql`.

#### Option B: Manual Import via phpMyAdmin
1. Open `http://localhost/phpmyadmin/` in your browser.
2. Click **New** and create database `crimeguard_db` (Collation: `utf8mb4_unicode_ci`).
3. Click on `crimeguard_db`, go to the **Import** tab.
4. Import `database/schema.sql`.
5. Import `database/seed.sql`.

---

### Step 3: Run the Servers

#### Start the PHP REST API Backend (Port 8000):
```powershell
npm run dev:php
```
*Direct command: `C:\xampp\php\php.exe -S localhost:8000 backend/router.php`*

#### In a second terminal, start the React Vite Frontend (Port 5173):
```powershell
npm run dev
```

Open your browser to:  
👉 **`http://localhost:5173/`**

---

## 7. Fast Evaluation Mode (1-Click Demo Logins)

The application includes an **instant 1-Click Evaluation switcher** directly on the Login page and in the Dashboard Header. You can test any role immediately without typing passwords:

- Click **Citizen View** to experience report lodgment, file uploads, and milestone tracking.
- Click **Officer View** to test case investigations, internal notes, tasks, and status changes.
- Click **Supervisor View** to triage unassigned complaints, assign officers, and view workload analytics.
- Click **Admin View** to inspect audit logs, manage users, and view system metrics.

> **Offline Demo Fallback:** If the PHP server is temporarily stopped during UI evaluation, CrimeGuard automatically serves rich seed data while displaying a clear **"Seed / Demo Mode"** indicator pill. When the PHP server is running, it connects seamlessly to the live API!

---

## 8. REST API Endpoints Overview

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login.php` | Authenticate user & issue session cookie + CSRF token | Public |
| `POST` | `/api/auth/register.php` | Register new citizen account with validation | Public |
| `GET` | `/api/auth/me.php` | Get authenticated user profile & session state | Authenticated |
| `POST` | `/api/auth/logout.php` | Terminate session & clear cookies | Authenticated |
| `GET` | `/api/auth/csrf.php` | Retrieve fresh CSRF token | Public |
| `GET` | `/api/reports/index.php` | List reports scoped to caller's role (supports search & filters) | Authenticated |
| `POST` | `/api/reports/create.php` | Lodge crime report (generates unique reference number) | Citizen / Guest |
| `GET` | `/api/reports/detail.php` | Full report details with role-sanitized fields | Authorized |
| `GET` | `/api/reports/track.php` | Public sanitized case lookup by Reference ID | Public |
| `POST` | `/api/reports/update-status.php` | Progress case workflow stage & notify citizen | Officer / Supervisor |
| `POST` | `/api/assignments/assign.php` | Assign case to eligible precinct detective | Supervisor / Admin |
| `POST` | `/api/notes/create.php` | Record confidential internal investigation note | Officer / Supervisor |
| `POST` | `/api/tasks/create.php` | Add actionable task with deadline | Officer / Supervisor |
| `POST` | `/api/tasks/update.php` | Update task status (completed / pending) | Officer / Supervisor |
| `POST` | `/api/evidence/upload.php` | Upload evidence (PDF, image, video up to 20MB) | Authorized |
| `GET` | `/api/analytics/overview.php` | Role-tailored metrics & Recharts datasets | Authenticated |
| `GET` | `/api/users/index.php` | List system users & active detectives | Admin / Supervisor |
| `POST` | `/api/users/create.php` | Provision user / officer account | Admin Only |
| `POST` | `/api/users/toggle-status.php`| Activate / Deactivate user (self-deactivation blocked) | Admin Only |
| `GET` | `/api/audit/index.php` | View security & compliance audit log stream | Admin Only |

---

## 9. Folder Structure

```
d:\WT cp/
├── backend/
│   ├── api/
│   │   ├── analytics/
│   │   ├── assignments/
│   │   ├── audit/
│   │   ├── auth/
│   │   ├── categories/
│   │   ├── evidence/
│   │   ├── notes/
│   │   ├── notifications/
│   │   ├── reports/
│   │   ├── stations/
│   │   ├── tasks/
│   │   └── users/
│   ├── config/
│   │   ├── cors.php
│   │   └── database.php
│   ├── middleware/
│   │   ├── auth.php
│   │   ├── csrf.php
│   │   ├── permissions.php
│   │   └── session.php
│   ├── uploads/
│   │   └── evidence/
│   ├── utils/
│   │   ├── logger.php
│   │   └── response.php
│   ├── router.php
│   └── setup.php
├── database/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── components/
│   │   ├── common/
│   │   └── dashboard/
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ToastContext.jsx
│   ├── layouts/
│   │   ├── DashboardLayout.jsx
│   │   └── PublicLayout.jsx
│   ├── pages/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── citizen/
│   │   ├── officer/
│   │   ├── public/
│   │   └── supervisor/
│   ├── routes/
│   │   └── AppRoutes.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 10. Security Implementation Highlights

1. **SQL Injection Defense**: Every single database query utilizes PDO prepared statements with parameterized input bindings.
2. **Password Storage**: Passwords are never saved in plain text. Secure Bcrypt hashing with random salt (`PASSWORD_BCRYPT`) is strictly enforced.
3. **Session Hardening**: Sessions employ `session.cookie_httponly = 1`, `session.cookie_samesite = 'Lax'`, and session ID regeneration upon login (`session_regenerate_id(true)`).
4. **CSRF Protection**: Tokens are generated cryptographically (`bin2hex(random_bytes(32))`) and verified via `hash_equals()` on state-modifying requests.
5. **File Upload Security**: Uploaded files have their MIME types verified through PHP `finfo`, are renamed with randomized collision-resistant identifiers, and stored in a directory protected by an `.htaccess` rule that blocks direct script execution.
6. **Safe Information Disclosure**: Public tracking endpoints omit all complainant personal information, suspect notes, and sensitive files.

---

## 11. Troubleshooting Common Setup Errors

- **Error: `Plugin caching_sha2_password could not be loaded`**:
  - Cause: A MySQL 8.0 server service is running on port 3306 alongside XAMPP.
  - Solution: Either configure the user authentication plugin to `mysql_native_password` in MySQL 8, or configure MySQL port in `backend/config/database.php` or `backend/setup.php`.
- **PowerShell: `running scripts is disabled on this system`**:
  - Solution: Run `npm.cmd` instead of `npm`, e.g. `npm.cmd run dev`.
- **Port 8000 already in use**:
  - Run PHP on another port (e.g. `php -S localhost:8080 backend/router.php`) and update the proxy port in `vite.config.js`.

---

## 12. Disclaimer

CrimeGuard is developed for an academic Web Technology college project. It is not an official government agency or emergency dispatch service. In real emergencies requiring immediate law enforcement response, dial **911** or **112**.
