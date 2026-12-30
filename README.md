<div align="center">

# 🍲 FoodBridge

**Connecting surplus food with the people who need it.**

A full-stack MERN platform that links food donors, NGOs and delivery volunteers, overseen by an admin portal.

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

[Features](#-features) • [Getting Started](#-getting-started) • [API](#-api-reference) • [Roadmap](#-roadmap)

</div>

---

## 📖 About

Restaurants, bakeries, hostels and households often have good food left over, while community shelters struggle to source it. **FoodBridge** gives them one place to list, request, approve and deliver surplus food before its collection deadline.

## ✨ Features

| Role | What they can do |
|---|---|
| 🏪 **Donor** | List surplus food, track donations, approve or reject NGO requests |
| 🤝 **NGO** | Browse available food, request quantities, track request status |
| 🚴 **Volunteer** | Find deliveries, accept tasks, update delivery status, view earnings |
| 🛡️ **Admin** | View metrics, manage users, donations and requests, assign volunteers |

**Platform highlights**

- **Over-claim protection:** requested quantity is reserved with an atomic database update.
- **Deadline expiry:** past-deadline listings are marked `Expired` when donations are read or acted on.
- **Portal switching:** non-admin users can move between Donor, NGO and Volunteer portals.
- **Strict delivery flow:** volunteers follow a fixed status order with handover confirmation.
- **Payout estimates:** configurable by distance, vehicle type and urgency.

<!-- Add screenshots here, for example:
## 📸 Screenshots
![Landing page](docs/screenshots/landing.png)
-->

## 🔄 How It Works

```mermaid
flowchart LR
    A[Donor lists food] --> B[NGO requests it]
    B --> C{Donor or admin decides}
    C -->|Rejected| D[Quantity restored]
    C -->|Approved| E[Volunteer assigned]
    E --> F[Collected]
    F --> G[In Transit]
    G --> H[Delivered]
```

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, Axios, Lucide Icons, CSS |
| **Backend** | Node.js, Express 4 |
| **Database** | MongoDB Atlas, Mongoose 9 |
| **Auth & security** | JSON Web Tokens, bcryptjs, CORS, dotenv |
| **Tooling** | Concurrently, custom dev preflight script |

## 🏗️ Architecture

```mermaid
flowchart LR
    UI[React SPA<br/>:5173] -->|REST + JWT| API[Express API<br/>:5000]
    API --> DB[(MongoDB Atlas)]
```

## 📂 Project Structure

```text
.
├── package.json              # Runs backend and frontend together
├── .env.example              # Environment variable template
├── scripts/dev-preflight.js  # Port and Vite lockfile checks
├── backend/
│   ├── server.js             # App entry point
│   ├── seed.js               # Sample data seeder
│   ├── config/               # Database connection
│   ├── models/               # User, Donation, Request
│   ├── controllers/          # Business logic
│   ├── routes/               # API routes
│   ├── middleware/           # Auth, rate limit, ID validation
│   └── utils/                # Expiry sync, payout estimator
└── my-react-app/
    └── src/
        ├── Features/Public/  # Public pages
        └── components/       # Context, routes, services, portals
```

## 🚀 Getting Started

### Prerequisites

- Node.js 24 (developed on `v24.12.0`) and npm
- A MongoDB Atlas cluster or other MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix my-react-app
```

### 3. Configure environment variables

```bash
cp .env.example backend/.env
```

Fill in your MongoDB connection string and the values below.

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `JWT_SECRET` | **Required.** Random string of at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| `VOLUNTEER_BASE_FARE` | Optional. Base delivery payout |
| `VOLUNTEER_RATE_PER_KM` | Optional. Payout per kilometre |
| `VOLUNTEER_URGENT_MULTIPLIER` | Optional. Applied within 6 hours of the deadline |
| `VOLUNTEER_VEHICLE_MULTIPLIERS` | Optional. Per-vehicle multipliers (format in `.env.example`) |

Generate a secure secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Seed sample data (optional)

```bash
cd backend
node seed.js
cd ..
```

> ⚠️ Run the seeder against a development database only.

### 5. Start the app

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend health check | http://localhost:5000/api/health |

## 📡 API Reference

All routes are prefixed with `/api`. Protected routes need an `Authorization: Bearer <token>` header.

<details>
<summary><b>Auth</b> (<code>/api/auth</code>)</summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create an account |
| POST | `/login` | Log in (rate limited) |
| GET | `/me` | Current user |
| PUT | `/profile` | Update profile |
| PATCH | `/change-password` | Change password |
| POST | `/switch-role` | Switch active portal |

</details>

<details>
<summary><b>Donations</b> (<code>/api/donations</code>)</summary>

| Method | Endpoint | Access |
|---|---|---|
| GET | `/public`, `/stats` | Public |
| POST | `/` | Donor |
| GET | `/available` | NGO, Admin |
| GET | `/my` | Donor |
| GET | `/:id` | Authenticated |
| PUT | `/:id` | Donor |
| PATCH | `/:id/cancel` | Donor |

</details>

<details>
<summary><b>Requests</b> (<code>/api/requests</code>)</summary>

| Method | Endpoint | Access |
|---|---|---|
| POST | `/` | NGO |
| GET | `/my` | NGO |
| GET | `/donor` | Donor |
| GET | `/:id` | Authenticated |
| PATCH | `/:id/decision` | Donor, Admin |
| PATCH | `/:id/cancel` | NGO |

</details>

<details>
<summary><b>Volunteer</b> (<code>/api/volunteer</code>)</summary>

| Method | Endpoint | Description |
|---|---|---|
| GET | `/opportunities` | Open deliveries |
| POST | `/tasks/:id/accept` | Accept a task |
| GET | `/tasks`, `/tasks/:id` | View tasks |
| PATCH | `/tasks/:id/status` | Update delivery status |
| GET | `/earnings` | Earnings summary |

</details>

<details>
<summary><b>Admin</b> (<code>/api/admin</code>)</summary>

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Metrics and monthly trends |
| GET | `/users`, `/users/:id` | View users |
| POST | `/users/create-admin` | Create an admin |
| PATCH | `/users/:id/status`, `/users/:id/role` | Manage users |
| GET | `/donations`, `/requests`, `/volunteers` | View records |
| DELETE | `/donations/:id` | Delete a donation |
| PATCH | `/requests/:id/assign-volunteer` | Assign a volunteer |

</details>

## 🔐 Security

- Passwords are salted and hashed with bcrypt and excluded from queries by default.
- The server refuses to start with a missing or weak `JWT_SECRET`.
- Login is limited to 10 failed attempts per 15 minutes per IP and email.
- Public registration as `admin` is blocked.
- Signup enforces password rules, Indian mobile number format and unique email.

## ✅ Quality Checks

```bash
cd my-react-app
npm run lint
npm run build
```

## 🗺️ Roadmap

- [ ] Live delivery tracking with Leaflet maps
- [ ] Real-time notifications with Socket.IO
- [ ] Automated test suite
- [ ] Shared rate-limit store (such as Redis) for multi-instance deployment
- [ ] Move frontend dependencies into `my-react-app/package.json`

## 🤝 Contributing

Contributions are welcome. Fork the repository, create a feature branch, commit your changes and open a pull request.

## 👤 Author

**Sakthivel K**

---

<div align="center">

⭐ If you find FoodBridge useful, consider giving it a star.

</div>
