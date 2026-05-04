# SIRS — Smart Infrastructure Reporting System
## Development Summary Reference
**Project:** AI-Integrated Web & Mobile Infrastructure Reporting System
**Client:** MDRRMO — Municipality of Tagoloan
**Last Updated:** April 25, 2026

---

## 1. Project Overview

SIRS is a web-based and mobile application designed to replace the manual and call-based infrastructure reporting process of the MDRRMO in Tagoloan. It integrates Artificial Intelligence (AI), Machine Learning (ML), GPS geotagging, and real-time tracking to improve incident reporting, verification, dispatch, and data management.

The system is aligned with **SDG 11** — making cities inclusive, safe, resilient, and sustainable.

---

## 2. System Modules

| Module | Description |
|---|---|
| **Reporting Module** | Citizens submit infrastructure reports with images and GPS location via mobile app |
| **AI Verification Image Module** | AI validates images, classifies issue type, assesses severity, removes duplicates |
| **Location Data Module** | GPS geotagging captures exact coordinates; maps display incident locations |
| **Dashboard & Tracking Module** | MDRRMO personnel monitor reports, track responders, manage incidents in real time |

---

## 3. Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Laravel** (PHP) | Core framework — routing, auth, API, database, file storage |
| **Laravel Sanctum** | Token-based API authentication for web and mobile |
| **Laravel Echo + Pusher** | Real-time updates — live feed, responder tracking, notifications |
| **Spatie Permission** | Role-based access control (Citizen / Responder / Admin) |
| **Spatie Activity Log** | Audit trail — logs all report actions, dispatches, exports |
| **Laravel Media Library** | Image upload handling and storage management |
| **GuzzleHTTP** | PHP HTTP client — calls the Python AI service from Laravel |
| **DomPDF** (`barryvdh/laravel-dompdf`) | Server-side PDF report generation from Blade templates |
| **Maatwebsite Excel** | Excel (.xlsx) export for logs and monthly reports |

### Web Frontend
| Technology | Purpose |
|---|---|
| **React** | Admin dashboard UI — included in Laravel-React starter kit |
| **Inertia.js** | Bridges Laravel and React without a separate API layer |
| **Tailwind CSS** | Utility-first CSS — bundled with the Laravel starter kit |
| **shadcn/ui** | Pre-built UI components (tables, dialogs, badges, cards) |
| **react-map-gl / Leaflet** | Map display — incident pins, heatmap, responder tracking |
| **Recharts** | Charts — 7-day incident bar chart, severity donut chart |
| **React Table** | Reports list with sorting, filtering, and pagination |
| **jsPDF + html2canvas** | Client-side PDF export from the dashboard screen |
| **Axios** | HTTP client for calling Laravel API endpoints |
| **Zustand** | Lightweight state management |
| **React Query** | API data fetching, caching, and auto-refresh |

### Mobile App
| Technology | Purpose |
|---|---|
| **React Native + Expo** | Cross-platform mobile app (iOS & Android) |
| **expo-camera** | Camera access for capturing incident photos |
| **expo-location** | GPS coordinates for automatic geotagging |
| **expo-notifications** | Push notifications for report status updates |
| **expo-image-picker** | Gallery photo selection |
| **expo-secure-store** | Encrypted token storage using device keychain |
| **@rnmapbox/maps** | Map display and offline map support on mobile |

### AI / Machine Learning
| Technology | Purpose |
|---|---|
| **Python + FastAPI** | Exposes ML model as an internal REST API |
| **EfficientNet** | Pre-trained image classifier — fine-tuned on infrastructure damage images |
| **TensorFlow / Keras** | Model loading, fine-tuning, and serving |
| **OpenCV** | Image preprocessing before AI analysis |
| **Pillow** | Image resizing and format handling |
| **NumPy** | Array operations in image preprocessing pipeline |
| **scikit-learn** | Model evaluation — accuracy reports, confusion matrix |
| **Matplotlib** | Chart image generation for PDF reports |
| **python-multipart** | Accepts image file uploads in FastAPI |

### Database & Hosting
| Technology | Purpose |
|---|---|
| **MySQL** | Relational database — maps to study ERD |
| **Hostinger** | Web hosting for Laravel + React web app |
| **GitHub** | Version control and CI/CD deployment |

---

## 4. Security Measures

### Authentication & Authorization
- **Laravel Sanctum** — token-based auth for all API requests
- **Spatie Permission** — three roles: Citizen, Responder, Admin
- **expo-secure-store** — encrypted token storage on mobile (device keychain)

### API Security
- **Laravel Throttle** — rate limiting (max 10 submissions/min per user)
- **HTTPS / SSL** — enforced on Hostinger; all data encrypted in transit
- **CORS policy** — only accepts requests from known origins
- **Laravel Form Requests** — server-side input validation on all endpoints
- **Laravel Eloquent ORM** — parameterized queries prevent SQL injection

### File Upload Security
- File type validation — JPEG and PNG only
- File size limit — 5MB maximum
- Virus scanning — ClamAV via `laravelium/laravel-antivirus`
- Private storage — files stored outside public folder, served via auth routes
- UUID file renaming — original filenames discarded on upload

### AI Service Security
- FastAPI service is internal only — restricted by IP, never publicly exposed
- Shared secret header — Laravel sends a key with every AI service call
- Input sanitization — image dimensions and format validated before model processing

### Data Protection
- **Spatie Activity Log** — full audit trail of all user actions
- **vinkla/hashids** — obfuscated database IDs in URLs
- Role-based data masking — citizen contact info hidden from Responder view
- Automated daily database backups via Hostinger scheduler

---

## 5. Report Generation

| Report | Format | Tool | Audience |
|---|---|---|---|
| Incident Summary Report | PDF | DomPDF | MDRRMO Officials |
| Monthly Infrastructure Log | XLSX | Maatwebsite Excel | Local Government |
| Responder Dispatch Record | PDF | DomPDF | Personnel |
| AI Verification Result | PDF | DomPDF + Matplotlib | Admin |
| Responder Activity Log | XLSX | Maatwebsite Excel | MDRRMO Officials |
| Dashboard Screen Export | PDF | jsPDF + html2canvas | Any user |
| Incident Heatmap | PNG | Leaflet / Mapbox Static API | Planning & Zoning |

---

## 6. Design System

### Typography
| Role | Font | Size / Weight |
|---|---|---|
| Page titles | Inter | 32px / 500 |
| Section headings | Inter | 22px / 500 |
| Card titles / table headers | Inter | 16px / 500 |
| Body text, form labels | DM Sans | 14px / 400 |
| Captions, timestamps | DM Sans | 12px / 400 |
| Column labels, tags | DM Sans Mono | 11px / 500 uppercase |

Load via Google Fonts:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
```

### Color Palette
| Role | Color | Hex |
|---|---|---|
| Primary (navbar, buttons) | Navy Blue | `#0C2D6B` |
| Links, active states | Government Blue | `#185FA5` |
| Info background | Blue Tint | `#E6F1FB` |
| High severity | Red | `#E24B4A` / `#FCEBEB` |
| Medium severity | Amber | `#BA7517` / `#FAEEDA` |
| Low / Resolved | Green | `#3B6D11` / `#EAF3DE` |
| Pending / Unverified | Gray | `#888780` |
| Page background | Off-white | `#F1EFE8` |
| Card surface | White | `#FFFFFF` |

---

## 7. Workspace Structure

```
SIRS.code-workspace
├── sirs-backend/                   ← Laravel
│   ├── app/Http/Controllers/
│   ├── app/Http/Requests/          ← input validation
│   ├── app/Http/Middleware/        ← auth + role checks 🔒
│   ├── app/Models/
│   ├── app/Exports/                ← Maatwebsite Excel exports
│   ├── database/migrations/
│   ├── resources/views/reports/    ← DomPDF Blade templates
│   ├── storage/app/private/        ← uploaded images 🔒
│   ├── routes/api.php
│   └── .env
│
├── sirs-web/                       ← React (Inertia)
│   ├── resources/js/Pages/
│   │   ├── Dashboard/              ← Control Center
│   │   ├── Reports/
│   │   ├── TacticalMap/
│   │   ├── Analytics/
│   │   ├── AIClassifications/
│   │   ├── Personnel/
│   │   ├── BroadcastAlerts/
│   │   ├── AuditTrails/
│   │   └── SystemSettings/
│   ├── resources/js/Components/
│   ├── resources/js/utils/
│   │   └── exportPdf.js            ← jsPDF + html2canvas helper
│   └── resources/js/api/           ← shared Axios service calls
│
├── sirs-mobile/                    ← React Native (Expo)
│   ├── app/                        ← Expo Router screens
│   │   ├── (tabs)/
│   │   ├── report/
│   │   └── map/
│   ├── components/
│   ├── hooks/
│   │   └── useSecureToken.js       ← expo-secure-store 🔒
│   └── api/                        ← same Axios service calls
│
└── sirs-ai/                        ← Python FastAPI
    ├── main.py                     ← FastAPI entry point
    ├── model/                      ← EfficientNet weights
    ├── middleware/
    │   └── auth.py                 ← secret key check 🔒
    ├── routers/
    │   ├── verify.py               ← POST /verify
    │   └── classify.py             ← POST /classify
    ├── charts/                     ← Matplotlib generators
    ├── utils/                      ← image preprocessing
    └── requirements.txt
```

---

## 8. User Roles

| Role | Access |
|---|---|
| **Citizen** | Submit reports, upload images, view own report status, receive notifications |
| **Responder** | View assigned incidents, update status, GPS tracked during response |
| **Admin** | Full access — manage all reports, users, responders, exports, settings |

---

## 9. Dashboard Pages (Web)

| Page | Description |
|---|---|
| **Control Center** | Live feed, stat cards, map overview, charts, activity log |
| **Tactical Map** | Full-screen map with incident pins, heatmap, responder tracking, filters |
| **Analytics** | Charts and graphs — weekly trends, barangay breakdown, response time |
| **AI Classifications** | AI verification results, confidence scores, flagged reports |
| **Personnel** | Manage responders — assign, track, view activity |
| **Broadcast Alerts** | Send alerts to citizens or responders by barangay |
| **Audit Trails** | Full system activity log — powered by Spatie Activity Log |
| **System Settings** | User management, roles, system configuration |

---

## 10. Key Install Commands

### Laravel Backend
```bash
composer require barryvdh/laravel-dompdf
composer require maatwebsite/excel
composer require spatie/laravel-permission
composer require spatie/laravel-activitylog
composer require vinkla/hashids
composer require laravelium/laravel-antivirus
composer require spatie/laravel-medialibrary
```

### React Web Frontend
```bash
npm install axios zustand @tanstack/react-query
npm install recharts
npm install jspdf html2canvas
npm install @react-pdf/renderer
npm install react-map-gl mapbox-gl
```

### React Native Mobile
```bash
npx expo install expo-camera
npx expo install expo-location
npx expo install expo-notifications
npx expo install expo-image-picker
npx expo install expo-secure-store
npm install @rnmapbox/maps
npm install axios
```

### Python AI Service
```bash
pip install fastapi uvicorn
pip install tensorflow
pip install opencv-python
pip install Pillow numpy scikit-learn
pip install matplotlib
pip install python-multipart
```

### Run All Services (VSCode Terminal)
```bash
# Backend
php artisan serve
php artisan migrate

# Web frontend
npm run dev

# Mobile app
npx expo start

# AI service
uvicorn main:app --reload
```

---

## 11. Testing Plan

| Type | Tool | Scope |
|---|---|---|
| **Black Box Testing** | Manual test cases | Verify inputs produce expected outputs per module |
| **Functional Testing** | Laravel PHPUnit | Backend API endpoint correctness |
| **Frontend Testing** | Jest + React Testing Library | Component rendering and interactions |
| **API Testing** | Thunder Client (VSCode) | Manually test all Laravel API routes |
| **Usability Evaluation** | SUS Questionnaire (10 items) | Conducted with MDRRMO personnel and citizens after deployment |

---

## 12. Development Checklist

### Phase 1 — Setup
- [ ] Initialize Laravel-React starter kit
- [ ] Set up MySQL database and run initial migrations
- [ ] Configure Laravel Sanctum authentication
- [ ] Set up GitHub repository and connect to Hostinger
- [ ] Install and configure all Laravel packages
- [ ] Set up VSCode workspace with all four folders

### Phase 2 — Backend API
- [ ] Create all Eloquent models and migrations (User, Report, Responder, Dispatch, AuditLog)
- [ ] Build Reporting Module API endpoints
- [ ] Build AI Verification Module (FastAPI + EfficientNet)
- [ ] Build Location Data Module (GPS + Mapbox/Leaflet integration)
- [ ] Build Dashboard & Tracking Module (real-time via Pusher)
- [ ] Implement role-based access control (Spatie Permission)
- [ ] Implement file upload with ClamAV scanning
- [ ] Build report export endpoints (DomPDF + Maatwebsite Excel)

### Phase 3 — Web Frontend
- [ ] Build Control Center (dashboard with live feed, stats, map, charts)
- [ ] Build Tactical Map page (full-screen map, filters, popups)
- [ ] Build Analytics page (charts and trend data)
- [ ] Build AI Classifications page
- [ ] Build Personnel management page
- [ ] Build Broadcast Alerts page
- [ ] Build Audit Trails page
- [ ] Build System Settings page

### Phase 4 — Mobile App
- [ ] Set up Expo project and navigation
- [ ] Build citizen report submission screen (camera, GPS, form)
- [ ] Build report status tracking screen
- [ ] Build map view for nearby incidents
- [ ] Implement push notifications
- [ ] Implement secure token storage

### Phase 5 — Testing & Evaluation
- [ ] Write and execute black box test cases for all modules
- [ ] Run functional tests via PHPUnit
- [ ] Conduct user testing sessions with MDRRMO personnel
- [ ] Administer SUS questionnaire and compute scores
- [ ] Fix issues found during testing

### Phase 6 — Deployment
- [ ] Deploy Laravel app to Hostinger
- [ ] Configure domain and SSL certificate
- [ ] Deploy Python AI service (separate server or container)
- [ ] Build and publish Expo mobile app
- [ ] Final end-to-end testing in production environment

---

## 13. References from Study

| Author | Year | Relevance |
|---|---|---|
| Bustillo, Patrimonio & Mateo | 2021 | Mobile-based incident reporting system |
| Prasetiyo et al. | 2021 | GPS EXIF geotagging for location mapping |
| Yasaswini et al. | 2026 | Geo-tagged AI road damage detection — direct parallel |
| Subhalakshmi et al. | 2025 | Geo-tagged inspections with authentication |
| Nasyiah | 2024 | SUS evaluation methodology |
| Popoola & Hussain | 2025 | AI and ML in infrastructure safety systems |
| Adenekan | 2025 | Explainable AI for decision-making systems |
| Feldman | 2024 | IPO model — conceptual framework basis |

---

*SIRS Development Summary — For internal team use only*
*Municipality of Tagoloan MDRRMO · © 2026*
