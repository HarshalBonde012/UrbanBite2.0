# UrbanBite

A full-stack food ordering and cloud kitchen management platform built with React.js, Java, Spring Boot, and MySQL.

## Features

- Customer registration and login with JWT authentication
- Forgot password with Resend email OTP, expiry, and attempt limits
- Food menu browsing and availability management
- Shopping cart, checkout, and coupon discounts
- Cash on Delivery and Razorpay online payment integration (UPI supported through Razorpay checkout)
- Customer order history and order status tracking
- Admin dashboard for menu, order, and customer management
- Revenue overview with total, daily, and monthly figures

## Technology Stack

**Frontend:** React.js, Vite, JavaScript, HTML5, CSS3  
**Backend:** Java 21, Spring Boot, Spring Security, JWT, REST APIs  
**Database:** MySQL, Spring Data JPA / Hibernate  
**Payments:** Razorpay  
**Build Tools:** npm, Maven

## Project Structure

```text
UrbanBite2.0/
├── backend/    # Spring Boot REST API
├── frontend/   # React + Vite application
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Java 21
- MySQL 8+
- Node.js and npm
- Maven (or use the included Maven Wrapper)

### 1. Database

Create the database and configure a MySQL user with access to it:

```sql
CREATE DATABASE urbanbite_db;
```

### 2. Backend

Open a terminal in `backend/`. Set these environment variables in the same terminal before starting Spring Boot:

**PowerShell example** (replace the placeholders with your own local values):

```powershell
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$env:URBANBITE_JWT_SECRET = "YOUR_LONG_RANDOM_JWT_SECRET"
$env:RAZORPAY_KEY_ID = "YOUR_RAZORPAY_TEST_KEY_ID"
$env:RAZORPAY_KEY_SECRET = "YOUR_RAZORPAY_TEST_KEY_SECRET"
$env:RESEND_API_KEY = "re_your_resend_api_key"
$env:RESEND_FROM_EMAIL = "onboarding@resend.dev"
.\\mvnw.cmd spring-boot:run
```

The backend runs at `http://localhost:8081`.

### 3. Frontend

Open a separate terminal in `frontend/`:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Environment Variables

| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | MySQL password for the backend database user |
| `URBANBITE_JWT_SECRET` | Secret used to sign JWTs |
| `RAZORPAY_KEY_ID` | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay API key secret |
| `RESEND_API_KEY` | Resend API key used to send password reset emails |
| `RESEND_FROM_EMAIL` | Verified sender address; defaults to `onboarding@resend.dev` for Resend testing |

Use Razorpay **Test Mode** credentials for local testing. For Resend testing, start with `onboarding@resend.dev` and the recipient address allowed by your Resend account. To email other users, verify a domain in Resend and set `RESEND_FROM_EMAIL` to an address on that domain. Never commit credentials, API secrets, database passwords, JWT secrets, or personal tokens to GitHub.

## Notes

- The frontend and backend are separate applications; run both during local development.
- Payment completion depends on correctly configured Razorpay credentials and webhook/payment verification setup.
- This repository is a development project. Add production-grade deployment, logging, monitoring, and security configuration before public production use.
