<div align="center">

# HireSphere — Frontend Web Application

**Modern React 19 + TypeScript Interface for HireSphere's AI Hiring, Screening & Live Interviewing Platform**

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5_(Strict)-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TanStack_Query-v5-FF4154?style=flat-square&logo=reactquery&logoColor=white" alt="TanStack Query v5" />
  <img src="https://img.shields.io/badge/WebRTC-Live_Room-333333?style=flat-square&logo=webrtc&logoColor=white" alt="WebRTC" />
</p>

[Backend API Repository](https://github.com/rajnish74/hiresphere) · [System Architecture](https://github.com/rajnish74/hiresphere/blob/main/docs/ARCHITECTURE.md) · [API Reference](https://github.com/rajnish74/hiresphere/blob/main/docs/API_REFERENCE.md)

</div>

---

## Overview

This repository houses the single-page web application for **HireSphere**, built with a feature-sliced, modular React architecture serving **Candidates**, **Recruiters / Hiring Managers / Technical Interviewers**, and **Platform Admins**.

### Key Frontend Modules

| Portal                     | Highlights                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Candidate Experience**   | Hybrid AI Semantic Job Search · Saved Job Alerts Modal · Smart ATS Resume Studio (3 A4 Print Templates + Live Scorer + PDF Critic) · 5-Turn AI Mock Interview Room (Webcam + Web Speech API + Question-Wise `.webm` Replay) · Timed Skill Assessments & Verified Badges · GitHub Profile Sync · Digital Offer E-Sign · Rejection Skill-Gap Insights · GDPR JSON Export                                                                             |
| **Recruiter & Team Suite** | Kanban Drag-and-Drop + List ATS Pipeline with Blind Screening · Modular 360° Candidate Drawer (7 Tabs) · Inline PDF Resume Preview Modal · AI JD Writer & Instant Inclusive Language Checker · Proctored Round 1 OA Builder (Tab-Switch Tracking) · Multi-Round Interview Scorecards · Bulk Stage & Personalized Email Templates · Talent Pool Tagging & Re-Engagement · Role-Aware Workspace Sidebar (`OWNER` / `HIRING_MANAGER` / `INTERVIEWER`) |
| **Live Interview Room**    | Viewport-locked WebRTC Peer-to-Peer Video + Screen Share + Collaborative Code Pad with **Browser Web Worker JavaScript Sandbox (3s kill-timer)** and self-hosted **Java 21 / Python 3** console execution                                                                                                                                                                                                                                          |
| **Admin Governance**       | Company Verification Drawer · Live Feature Flags & Global Maintenance Banner · Spam & Duplicate Job Guard · Redis Pub/Sub & AI Resilience Telemetry · Audit & Email Delivery Logs                                                                                                                                                                                                                                                                  |

---

## Architecture & Engineering Highlights

- **Strict Modular Feature Slices:** Organized under `src/features/*` (`auth`, `candidate`, `jobs`, `recruiter`, `admin`, `mock-interview`, `interview-room`, `resume-builder`, `assessments`, `messaging`, `settings`) with dedicated service clients (`src/services/*`) and reusable hooks.
- **Zero-Refresh Real-Time Sync (`useRealtimeSync`):** Maintains an authenticated Server-Sent Events (SSE) stream that automatically invalidates TanStack Query caches and dispatches a `hiresphere:realtime-sync` bridge event for `<100ms` cross-tab updates.
- **Stateless OAuth2 Callback Guard:** `OAuthCallbackPage` uses a `useRef` idempotency lock so React 19 StrictMode double-mounts never consume one-time Google/GitHub authorization codes twice.
- **Strict TypeScript Build:** Enforces `verbatimModuleSyntax`, `noUnusedLocals`, and `noUnusedParameters` (`tsc -b && vite build`).

```mermaid
flowchart LR
    subgraph Browser["React 19 SPA (Vite + TypeScript)"]
        UI["Feature Portals (Candidate · Recruiter · Admin)"]
        TQ["TanStack Query v5 Cache"]
        SSE["useRealtimeSync (SSE Listener)"]
        RTC["WebRTC P2P + JS Web Worker Sandbox"]
        AX["Axios apiClient (JWT + Refresh Rotation)"]
    end

    subgraph Server["HireSphere Spring Boot API (:8082)"]
        REST["REST Endpoints (/api/v1/**)"]
        HUB["SSE Notification & Signaling Hub"]
    end

    UI --> TQ --> AX -->|"Bearer JWT"| REST
    HUB -->|"Real-Time Events"| SSE
    SSE -->|"Invalidate Queries + Event Bridge"| TQ
    UI <--> RTC
    RTC <-->|"SDP / ICE / Code Sync"| HUB
```

---

## Project Structure

```text
src/
├── components/        # Shared UI primitives, layouts, MaintenanceBanner, SmartAvatar
├── context/           # AuthContext (JWT + OAuth2 session), BlindModeContext
├── features/
│   ├── admin/         # Governance dashboard, Feature Flags, Spam Guard, AI Ops
│   ├── assessments/   # Timed MCQ quizzes & Verified Skill Badges
│   ├── auth/          # Login, Register, Google/GitHub SocialAuthButtons, OAuthCallback
│   ├── candidate/     # Profile, GitHub Sync, Applications Drawer, Offer E-Sign, Rejection Insights
│   ├── interview-room/# WebRTC hook, LiveCodePad, Sandboxed JS Web Worker runner
│   ├── jobs/          # Semantic Search, Filters, Pagination, Saved Job Alerts
│   ├── mock-interview/# Webcam + SpeechRecognition + Question-wise video replay
│   ├── recruiter/     # Kanban Pipeline, Bulk Ops, Scorecards, AI JD Writer, Team RBAC
│   ├── resume-builder/# 3 ATS A4 Templates + PDF Critic
│   └── settings/      # Account, Security, Notifications, GDPR Data Export
├── hooks/             # useRealtimeSync, useDebounce
├── lib/               # queryClient, storage, errors, formatting helpers
└── services/          # Typed Axios API clients (auto JWT attach & refresh rotation)
```

---

## Local Setup

### Prerequisites

- Node.js 20+ and npm
- Running [HireSphere Backend](https://github.com/rajnish74/hiresphere) on `http://localhost:8082`

### Run Locally

```bash
npm install
npm run dev
```

- **Dev Server:** `http://localhost:5173`

### Production Build & Type Check

```bash
npm run build
```
