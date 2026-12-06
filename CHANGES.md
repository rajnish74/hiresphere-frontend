# What changed (refactor pass 1)

Verified: `tsc -p tsconfig.app.json --noEmit` => 0 errors (the original had 15, so `npm run build` failed).
NOT verified: `vite build` and running the app in a browser (no network in the sandbox). Run it and tell me what breaks.

## Architecture
- TanStack Query is now actually used (QueryClientProvider was missing; `useQuery` count was 0).
- Route-level code splitting (`React.lazy`) for every page; `ProtectedRoute` with roles; `ErrorBoundary`; real 404 page.
- Auth/role logic removed from layouts. Fixed a Rules-of-Hooks bug in `RecruiterLayout`
  (hooks were called after an early `return <Navigate/>`, which crashes on logout).
- `apiClient`: ONE refresh request for N parallel 401s (backend rotates refresh tokens and detects reuse),
  no refresh on /auth/* calls, session-expired event instead of `window.location` reload.
- All storage access in `lib/storage.ts`; corrupt `user` JSON can no longer crash boot; `isAuthenticated` comes from state.
- Query cache cleared on login/logout (no cross-user data).
- API types mirror the Java DTOs (`types/api.ts`, `types/job.ts`); `any` count 50 -> 38 and falling.
- Removed dead code: stray `@/` folder, duplicate shadcn files, `AuthPage.tsx`, `SocialAuthButtons`, `App.css`, unused deps (`cn`).

## Bugs fixed
- Email links `/applications/:id`, `/recruiter/applications/:id`, `/recruiter/jobs/:id` were blank pages. Now routed.
- Job search: debounce, cancelled/deduped requests, pagination (only page 1 was ever shown), URL-synced filters,
  `companyId` filter from company cards now works.
- Filter counts were hardcoded (24, 8, 16...) and exceeded the total. Now from `/jobs/facets`.
- `applyToJob(id || 1)`: could apply to job #1 by accident.
- Offer/Hired candidates saw "In Review" (mapper looked for a non-existent IN_REVIEW status).
- Salary ignored `salaryPeriod` (monthly/hourly shown as yearly).
- Bookmark by a logged-out user failed silently; recruiter hit a candidate-only endpoint on /jobs.

## Honesty pass (all invented data removed)
- Fake fallback jobs/companies, `?? 92` match score, `|| 12` applicants, "10,000+ / 50,000+ / 98%" claims,
  fake testimonial, fabricated "Reviews (24) 4.8/5, 96% recommend", invented company industry/location/size/website,
  "Gemini AI" claims (backend has no AI; it is a skills-overlap score), dead Google/GitHub buttons,
  nav links to pages that do not exist (AI Resume, Job Alerts, Messages), "Live ATS Database Sync".

## Design
- Landing hero: floating cards no longer cover the card title / timestamp.
- Top companies: centered, scales from 1 to 6 cards (was left-aligned with a hole).
- One font everywhere (Geist) instead of SF on Mac vs Segoe on Windows.
- 817 `indigo-*` utilities -> `primary-*` tokens: the brand color now lives in one place (`index.css`).
- Loading skeletons, empty and error states with retry on listing, detail, landing, dashboard, companies.
- Relative dates ("2 days ago"), "Salary not disclosed" instead of "Competitive CTC".

## Not done yet (next passes)
1. Same hook treatment for: Saved jobs, My applications, Profile tabs, all recruiter pages (pipeline, job wizard, candidates).
2. Split 688-line `CompanyApplicationsTable` and 472-line `CandidatePipelinePage`.
3. react-hook-form + zod for login/register/apply/post-job forms.
4. Admin console UI (backend is ready), notification bell wired to `/notifications`, "report job" UI.
5. Accessibility pass (focus trap in modals, labels), dark mode or remove its unused tokens.
6. Tests (Vitest + Testing Library) and a frontend CI job.
7. Security: move refresh token to an httpOnly cookie (needs a small backend change; only `lib/storage.ts` changes on the client).
8. Backend: add `industry`/`location` to `TopCompany`, and a real recommendations endpoint.
