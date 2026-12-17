# AI Jobs Explorer API (ITE5315 Final Project)

**Student Name:** JOSE JAVIER SANTANA VERA  
**Student ID:** N01753766  
**Course:** ITE5315 — Web Programming & Framework 1 (Fall 2026)  
**Submission Date:** December 16, 2026  

---

## Project Links
* **Live Deployed API (Vercel):** https://webframeworkcourse2026finalproject.vercel.app
* **GitHub Repository:** https://github.com/javi086/web_framework_course_2026_final_project
* **Jira Board:** https://javi086mx.atlassian.net/jira/software/projects/WC/boards/2?sprintStarted=true&filter=&groupBy=none
* **Exported Postman Collection:** `docs/ITE5315 - AI Jobs Explorer API.postman_collection.json`

---

## Project Overview
The **AI Jobs Explorer API** evolves my Assignments 1 and 2 dataset explorer into a persistent, secure REST API built with **Node.js**, **Express**, **MongoDB Atlas**, **Mongoose**, **EJS**, and **JWT authentication**.

* **Public Job Discovery (`jobs` collection):** Browse, search, filter (`job_category`, `experience_level`), sort (`annual_salary_usd`), and paginate **1,500** cleaned AI job records imported from `data/dataset.json`.
* **Saved Jobs & Application Tracker (`applications` collection):** Registered job seekers can save job postings, track their application status (`saved`, `applied`, `interviewing`, `offer`, `rejected`), and manage personal notes.
* **Authentication & Ownership (`users` collection):** Stateless JWT authentication (`Authorization: Bearer <token>`) with `bcryptjs` password hashing and strict `ownerId` checks ensuring users can only view, edit, or delete their own saved applications.

---

## Project Evolution Across Phases

| Phase | Milestone | Key Deliverables Completed |
| :--- | :--- | :--- |
| **Phase 0** | Planning & Design | Selected the AI Jobs Market dataset and Saved Jobs / Application Tracker workflow; drafted Mongoose schemas and route map; set up Jira board and GitHub repository. |
| **Phase 1** | DB Foundation | Configured MongoDB Atlas (`ai_jobs_explorer`) and `src/config/db.js`; created `Job` and `Application` models; imported 1,500 records via `scripts/seed.js`; built `/api/health`, `/api/jobs`, `/api/jobs/:id`, and persistent `POST /api/applications`; exported Phase 1 Postman collection. |
| **Phase 2** | Full REST & Queries | Completed full CRUD (`GET`, `POST`, `PUT`, `DELETE`) for `/api/applications`; added combined pagination (`page`, `limit`), filtering (`job_category`, `experience_level`), search, and sorting (`-annual_salary_usd`) to `GET /api/jobs`; added validation and centralized error handling. |
| **Phase 3** | Auth & Security | Created `User` model with `bcryptjs` password hashing; implemented `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`; built `src/middleware/authMiddleware.js`; enforced `ownerId` ownership isolation (`401 Unauthorized` and `403 Forbidden`); verified with multi-user Postman tests. |
| **Phase 4** | Deployment & Release | Added `vercel.json`, serverless-safe MongoDB connection caching, and root `package.json` / `package-lock.json` for automatic CI/CD deployment on Vercel; finalized Postman collection, README, report, video walkthrough, and live presentation. |

---

## API Endpoints Reference

| Method | Endpoint | Access | Purpose & Key Inputs | Success / Common Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Check server and MongoDB Atlas connection status (no secrets exposed) | `200 OK` |
| `GET` | `/api/jobs` | Public | List jobs with optional `page`, `limit`, `job_category`, `experience_level`, `search`, and `sort` (e.g., `-annual_salary_usd`) | `200 OK` / `400 Bad Request` / `500` |
| `GET` | `/api/jobs/:id` | Public | Retrieve a single job posting by `job_id` (e.g., `AIJOB0001`) or MongoDB `_id` | `200 OK` / `404 Not Found` |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`), hash password with `bcryptjs`, and return a signed JWT | `201 Created` / `400` / `409 Conflict` |
| `POST` | `/api/auth/login` | Public | Verify email/password credentials and return a signed JWT | `200 OK` / `401 Unauthorized` |
| `GET` | `/api/auth/me` | Protected (`JWT`) | Return the authenticated user's profile without `passwordHash` | `200 OK` / `401 Unauthorized` |
| `GET` | `/api/applications` | Protected (`JWT` + Owner) | List only saved applications owned by the authenticated user (`ownerId: req.user.userId`) | `200 OK` / `401 Unauthorized` |
| `GET` | `/api/applications/:id` | Protected (`JWT` + Owner) | Retrieve a single saved application if owned by `req.user.userId` | `200 OK` / `401` / `403` / `404` |
| `POST` | `/api/applications` | Protected (`JWT` + Owner) | Create a saved job application (`jobId`, `status`, `notes`); `ownerId` is set server-side from JWT | `201 Created` / `400` / `401` / `404` |
| `PUT` | `/api/applications/:id` | Protected (`JWT` + Owner) | Update `status` and/or `notes` on an application owned by `req.user.userId` | `200 OK` / `400` / `401` / `403` / `404` |
| `DELETE` | `/api/applications/:id` | Protected (`JWT` + Owner) | Permanently delete an application owned by `req.user.userId` | `200 OK` / `401` / `403` / `404` |

*(Legacy/UI routes served via `routes.js`: `/`, `/about`, `/add`, `/table`, `/table-js`, `/data`, `/data/:id`, `/random`, `/search`, `/filter`, and `/categories`.)*

---

## Database Collections (`ai_jobs_explorer`)
* **`jobs` (`src/models/Job.js`):** Public reference catalog of 1,500 AI jobs (`job_id`, `job_title`, `job_category`, `experience_level`, `annual_salary_usd`, nested `location: { city, country }`, `skillsList` array, `imageUrl`, `imageAlt`, `timestamps`).
* **`applications` (`src/models/Application.js`):** User-owned job application records (`jobId`, `status` enum, `notes`, `ownerId` referencing `User`, `timestamps`).
* **`users` (`src/models/User.js`):** Registered accounts (`name`, unique lowercase `email`, `passwordHash`, `role`, `timestamps`).

---

## Tech Stack
* **Runtime & Framework:** Node.js, Express.js
* **Database & ODM:** MongoDB Atlas, Mongoose
* **Authentication & Security:** `bcryptjs`, `jsonwebtoken` (JWT)
* **Template Engine:** EJS (`views/table.ejs`) + static HTML/CSS (`public/`)
* **Environment & Deployment:** `dotenv`, Vercel (`@vercel/node`), GitHub CI/CD

---

## Folder Structure
```text
├── data/
│   └── dataset.json
├── docs/
│   ├── ai_jobs_market_2025_2026.csv
│   └── ITE5315 - AI Jobs Explorer API.postman_collection.json
├── public/
│   ├── about.html
│   ├── add.html
│   ├── index.html
│   └── style.css
├── scripts/
│   └── seed.js
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   └── jobController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Job.js
│   │   └── User.js
│   └── routes/
│       ├── api.js
│       └── jobRoutes.js
├── views/
│   └── table.ejs
├── .env.example
├── package.json
├── package-lock.json
├── README.md
├── routes.js
├── server.js
└── vercel.json