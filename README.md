<p align="center">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 2C16 2 6 14 6 20a10 10 0 0020 0C26 14 16 2 16 2z' fill='%23C0392B'/%3E%3C/svg%3E" width="64" height="64" alt="BloodBridge Logo"/>
</p>

<h1 align="center">🩸 BloodBridge</h1>

<p align="center">
  <strong>Every Drop Counts. Every Second Matters.</strong><br/>
  A real-time blood management platform connecting donors, hospitals, and blood banks across Bangalore.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-blue?style=flat-square" alt="Tech Stack" />
  <img src="https://img.shields.io/badge/backend-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/maps-Leaflet.js-199900?style=flat-square&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/auth-Google%20OAuth-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google OAuth" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License" />
</p>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Database Schema](#database-schema)
- [Configuration](#configuration)
- [Role Portals](#role-portals)
- [Demo Mode](#demo-mode)
- [Dark Mode](#dark-mode)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**BloodBridge** is a full-featured, single-page web application designed to streamline blood donation management in Bangalore. It connects three key stakeholders—**Donors**, **Hospitals**, and **Blood Banks**—through a unified, real-time platform. The app supports both online (Supabase) and offline (localStorage) data modes, making it fully functional even without a network connection.

---

## Features

### 🏠 Landing Page
- Animated hero section with particle effects, EKG heartbeat line, and cityscape silhouette
- Role-based navigation cards (Donor, Hospital, Blood Bank)
- "How It Works" section with scroll-triggered step animations
- Fully responsive footer with social links

### 🩸 Donor Portal
- **Authentication**: Email/password login & sign-up, Google OAuth (Supabase Auth), and Demo Mode with 10 pre-seeded donor profiles
- **Dashboard**: Personalized welcome banner, eligibility status card, live interactive map (Leaflet.js), nearby blood banks with distance calculation (Haversine), donation impact stats, and real-time alert feed
- **Donor Screening**: Multi-step health assessment form (Basic Info → Health History → Risk Check → Consent) with step progress indicators, validation, and result screen
- **Eligibility Engine**: Centralized rule-based system checking age (18–65), weight (≥50 kg), hemoglobin (≥12.5 g/dL), availability status, and 90-day cooldown between donations
- **Donation History**: Full record of past donations with status tracking
- **Settings**: Profile management, availability toggle, dark mode preference

### 🏥 Hospital Portal
- **Registration**: Detailed hospital onboarding form with auto-detection of nearest blood bank (Haversine)
- **Dashboard**: Quick stats (total requests, units requested, fulfilled, pending), blood demand request form, real-time request tracking
- **Request History**: Filterable list of all blood requests with status badges
- **Registered Hospitals**: Browse all hospitals on the platform with quick dashboard access
- **Settings**: Hospital profile editing, danger zone for data management

### 🏦 Blood Bank Portal
- **Registration**: Full blood bank onboarding with services offered, operating hours, and geo-coordinates
- **Dashboard**: Live inventory grid for all 8 blood groups (A+, A−, B+, B−, AB+, AB−, O+, O−) with inline editing, critical/low-stock/sufficient indicators, tabbed navigation for request management
- **Approvals**: Incoming blood requests from hospitals with approve/reject workflow
- **Request Management**: View and manage all requests routed to the blood bank
- **Registered Blood Banks**: Directory listing with quick access
- **Settings**: Profile and operational configuration

### 🗺️ Interactive Maps
- Leaflet.js-powered maps with OpenStreetMap tiles
- Live GPS tracking of donor location via `watchPosition`
- Custom SVG markers for donors, hospitals, and blood banks
- Distance-aware popups with contact information
- Recenter button and map route support (Leaflet Routing Machine / OSRM)

### 🔔 Real-Time Features
- Supabase Realtime subscriptions on `requests`, `inventory`, and `alerts` tables
- Instant UI updates via event-driven listener system
- Toast notification system (success/error/info/warning) with auto-dismiss and hover-to-pause
- Modal overlay system for confirmations and detail views
- Bell icon with badge counter for unread alerts

### 🎨 Design System
- Custom CSS design tokens (colors, typography, spacing, shadows, motion)
- Google Fonts: **Outfit** (display) + **Inter** (body)
- Rich animation library: page transitions, stagger-in, count-up, scroll-triggered reveals, confetti bursts, FLIP animations, skeleton loaders
- Fully responsive sidebar navigation with role-specific items
- Glassmorphism and gradient accents

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      Browser (SPA)                       │
│                                                          │
│  index.html ──► app.js (Router) ──► Page Modules         │
│                     │                    │                │
│                     ▼                    ▼                │
│              DataStore (Singleton)   Components           │
│              ┌──────┴──────┐         (Sidebar, Toast,     │
│              │             │          Modal, Bell)        │
│        Supabase      localStorage                        │
│        (online)      (offline)                            │
│              │                                           │
│              ▼                                           │
│     Supabase Realtime                                    │
│     (postgres_changes)                                   │
└──────────────────────────────────────────────────────────┘
```

**Key Architectural Decisions:**

| Aspect | Choice | Rationale |
|--------|--------|-----------|
| Framework | Vanilla JS (ES6 Modules) | Zero build step, maximum simplicity |
| Routing | Hash-based SPA router | No server config needed, works from `file://` |
| State | Singleton DataStore | Single source of truth, supports dual-mode (Supabase + localStorage) |
| Backend | Supabase (BaaS) | Auth, PostgreSQL, Realtime, Row-Level Security — zero server code |
| Maps | Leaflet.js + OSM | Free, open-source, rich plugin ecosystem |
| Styling | Vanilla CSS + Custom Properties | Full control, dark mode via variable overrides |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Markup** | HTML5 with semantic elements |
| **Styling** | Vanilla CSS, CSS Custom Properties, Google Fonts |
| **Logic** | Vanilla JavaScript (ES6 Modules) |
| **Backend** | [Supabase](https://supabase.com) (PostgreSQL, Auth, Realtime) |
| **Auth** | Supabase Auth — Google OAuth 2.0 (implicit & PKCE flows), email/password |
| **Maps** | [Leaflet.js](https://leafletjs.com) 1.9.4 + [Leaflet Routing Machine](https://www.liedman.net/leaflet-routing-machine/) 3.2.12 |
| **Geolocation** | Browser Geolocation API (`watchPosition`) |
| **Hosting** | Any static file server (no build step required) |

---

## Project Structure

```
BloodBridge/
├── index.html                 # App shell — all CSS/JS imports, meta tags, favicon
├── supabase-schema.sql        # Full database schema + seed data (5 banks, 5 hospitals, 10 donors)
├── .env                       # Environment variables (Supabase keys — gitignored)
├── .gitignore
│
├── css/
│   ├── index.css              # Design system — tokens, reset, dark mode, utilities
│   ├── animations.css         # Keyframe animations — page transitions, pulses, shakes
│   ├── components.css         # Sidebar, toast, modal, bell, skeleton, cards
│   ├── homepage.css           # Hero, role cards, "How It Works", footer
│   ├── hospital.css           # Hospital registration, dashboard, history, settings
│   ├── bloodbank.css          # Blood bank dashboard, inventory grid, approvals
│   ├── bloodbank-tabs.css     # Tabbed navigation within blood bank views
│   ├── donor.css              # Donor login, dashboard, screening, settings
│   └── map.css                # Map container, popups, custom markers, route panel
│
├── js/
│   ├── app.js                 # SPA router, OAuth callback handler, route registration
│   ├── data-store.js          # Dual-mode DataStore (Supabase ↔ localStorage)
│   ├── components.js          # Shared UI: sidebar, toast, modal, SVG icons, bell
│   ├── animations.js          # Animation controller: countUp, staggerIn, confetti, FLIP
│   ├── eligibility.js         # Donor eligibility engine (age, weight, Hb, cooldown)
│   ├── supabase-config.js     # Supabase toggle, URL, anon key, OAuth redirect
│   ├── supabase-client.js     # Supabase client wrapper (auth functions, session mgmt)
│   ├── geo-watcher.js         # Singleton GPS module (shared watchPosition)
│   ├── map-donor.js           # DonorMap class — Leaflet map with live location
│   ├── map-icons.js           # Custom SVG Leaflet marker icons
│   ├── map-route.js           # Route display using Leaflet Routing Machine / OSRM
│   ├── realtime-sim.js        # Realtime simulation engine (currently disabled)
│   │
│   └── pages/
│       ├── homepage.js            # Landing page with hero, role cards, animations
│       ├── donor-login.js         # Donor auth: Login/SignUp tabs, Google OAuth, demo mode
│       ├── donor-setup.js         # Google OAuth profile setup (new users)
│       ├── donor-dashboard.js     # Donor dashboard: welcome, eligibility, map, alerts
│       ├── donor-screening.js     # Multi-step health screening form
│       ├── donor-history.js       # Donor donation history
│       ├── donor-settings.js      # Donor profile & preferences
│       ├── hospital-register.js   # Hospital registration form
│       ├── hospital-list.js       # Registered hospitals directory
│       ├── hospital-dashboard.js  # Hospital dashboard: stats, demand form, requests
│       ├── hospital-history.js    # Hospital request history
│       ├── hospital-settings.js   # Hospital profile settings
│       ├── bloodbank-register.js  # Blood bank registration form
│       ├── bloodbank-list.js      # Registered blood banks directory
│       ├── bloodbank-dashboard.js # Blood bank dashboard: inventory, requests
│       ├── bloodbank-approvals.js # Blood bank request approval workflow
│       ├── bloodbank-requests.js  # Blood bank request management
│       └── bloodbank-settings.js  # Blood bank profile settings
```

---

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- A local HTTP server (required for ES6 modules — `file://` won't work)
- *(Optional)* A [Supabase](https://supabase.com) project for online mode

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/BloodBridge.git
cd BloodBridge
```

### 2. Serve Locally

Since the app uses ES6 modules, you need a local HTTP server. Choose any:

```bash
# Option A: Python
python -m http.server 3000

# Option B: Node.js (npx)
npx serve .

# Option C: VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

Then open **http://localhost:3000** in your browser.

### 3. (Optional) Configure Supabase

If you want to use your own Supabase project instead of the default:

1. Create a new project at [supabase.com](https://supabase.com)
2. Run `supabase-schema.sql` in the Supabase SQL Editor to create tables and seed data
3. Enable Google OAuth in **Authentication → Providers → Google**
4. Update `js/supabase-config.js` with your project credentials:

```javascript
export const USE_SUPABASE = true;
export const SUPABASE_URL = 'https://your-project.supabase.co';
export const SUPABASE_ANON_KEY = 'your-anon-key';
```

### 4. Offline / Demo Mode

To run without Supabase, simply set:

```javascript
// js/supabase-config.js
export const USE_SUPABASE = false;
```

The app will use `localStorage` with pre-seeded data (5 blood banks, 5 hospitals, 10 donors).

---

## Database Schema

The Supabase PostgreSQL schema consists of 6 core tables:

```mermaid
erDiagram
    HOSPITALS ||--o{ REQUESTS : creates
    HOSPITALS }o--|| BLOOD_BANKS : nearest_to
    BLOOD_BANKS ||--o{ INVENTORY : manages
    BLOOD_BANKS ||--o{ REQUESTS : receives
    BLOOD_BANKS ||--o{ ALERTS : generates
    DONORS ||--o{ ALERTS : receives
    REQUESTS ||--o{ ALERTS : triggers

    HOSPITALS {
        uuid id PK
        text name
        text registration_id
        text address
        text contact
        text specialization
        float lat
        float lng
        uuid nearest_blood_bank_id FK
        boolean is_verified
    }

    BLOOD_BANKS {
        uuid id PK
        text name
        text registration_id
        text address
        text contact
        text operating_hours
        text[] services_offered
        float lat
        float lng
        boolean is_active
    }

    INVENTORY {
        uuid id PK
        uuid blood_bank_id FK
        text blood_group
        integer units
        timestamp updated_at
    }

    DONORS {
        uuid id PK
        text full_name
        text phone
        text email
        text blood_group
        float hemoglobin
        integer age
        integer weight
        float lat
        float lng
        date last_donation_date
        boolean is_available
        integer total_donations
    }

    REQUESTS {
        uuid id PK
        text request_code
        uuid hospital_id FK
        uuid blood_bank_id FK
        text blood_group
        integer units_required
        text urgency
        text status
    }

    ALERTS {
        uuid id PK
        uuid request_id FK
        uuid blood_bank_id FK
        uuid donor_id FK
        text blood_group
        text urgency
        text status
    }
```

### Realtime Subscriptions

The following tables publish changes via Supabase Realtime:
- `requests` — New/updated blood requests
- `inventory` — Blood unit stock changes
- `alerts` — Donor alert notifications

### Seed Data

The `supabase-schema.sql` includes production-representative seed data for Bangalore:
- **5 Blood Banks**: Rotary TTK, Karnataka Red Cross, Jeeva Voluntary, Lions Club, Bangalore Baptist
- **5 Hospitals**: Fortis, Manipal, Apollo, Sakra World, Bangalore Baptist
- **10 Donors**: With realistic profiles, blood groups, and donation histories
- **40 Inventory Rows**: 8 blood groups × 5 blood banks
- **8 Sample Requests** with varying urgency and status
- **3 Sample Alerts** linking requests to donors

---

## Configuration

### Environment Variables (`.env`)

The `.env` file contains sensitive Supabase credentials and is **gitignored**. Required keys:

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous (public) API key |

### Supabase Config (`js/supabase-config.js`)

| Export | Default | Description |
|--------|---------|-------------|
| `USE_SUPABASE` | `true` | `true` = online mode (Supabase), `false` = offline mode (localStorage) |
| `SUPABASE_URL` | Provided | Supabase project URL |
| `SUPABASE_ANON_KEY` | Provided | Supabase anon key |
| `OAUTH_REDIRECT_URL` | Auto-detected | Google OAuth redirect (derived from `window.location`) |

---

## Role Portals

### Donor Flow
```
Homepage → Donor Login (Email / Google / Demo) → Dashboard → Alerts → Accept → Screening → Route to Blood Bank
                                                           → History
                                                           → Settings
```

### Hospital Flow
```
Homepage → Hospital Register → Registered Hospitals → Select Hospital → Dashboard → Create Blood Demand → Track Request
                                                                      → Request History
                                                                      → Settings
```

### Blood Bank Flow
```
Homepage → Blood Bank Register → Registered Banks → Select Bank → Dashboard (Inventory + Requests)
                                                                → Approvals (Accept/Reject)
                                                                → Settings
```

---

## Demo Mode

BloodBridge includes a **full-featured Demo Mode** for testing without live authentication:

1. Navigate to the **Donor Login** page
2. Expand the **🧪 Demo Accounts** section
3. Select any of the **10 pre-configured donor profiles**
4. Click **"Continue to Dashboard"**

Demo mode uses the same data layer (localStorage or Supabase) and provides full access to all donor features including the dashboard, alerts, screening, history, and settings.

---

## Dark Mode

BloodBridge supports a comprehensive **dark mode** that persists across sessions via `localStorage`:

- Toggle available in **Donor Settings** and **Blood Bank / Hospital Settings**
- Implemented via CSS Custom Property overrides on `body.dark-mode`
- Covers all UI elements: sidebar, cards, forms, modals, toasts, maps, charts
- Preference saved as `bloodbridge_darkmode` in localStorage and applied on page load before any async work (prevents flash of light mode)

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is open-source and available under the [MIT License](LICENSE).

---

<p align="center">
  <strong>Built with ❤️ for Bangalore's blood donation ecosystem</strong><br/>
  <em>"Every drop you give can save a life."</em>
</p>
