/** What the apply wizard collects. Only the fields the backend (ApplyRequest) accepts. */
export interface ApplyFormData {
  /** Read-only: comes from the account, the backend does not take it in the request */
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  /** Annual, in rupees, as typed */
  expectedSalary: string;
  /** yyyy-mm-dd */
  availableFrom: string;
  /** Name of the resume currently on the candidate's profile ("" = none) */
  resumeName: string;
  /** Optional message to the hiring team (sent as coverLetter) */
  note: string;
}

export type ApplyErrors = Partial<Record<keyof ApplyFormData, string>>;

/** Mirrors GET /candidates/me/apply-prefill */
export interface ApplyPrefill {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  resumeName?: string | null;
}

// Mirrors ApplyRequest.java
export const NOTE_MAX = 3000;
export const LOCATION_MAX = 100;
const PHONE_RE = /^\+?[0-9]{8,14}$/;

export const normalizePhone = (p: string) => p.replace(/[\s()-]/g, "");

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function validateDetails(f: ApplyFormData): ApplyErrors {
  const e: ApplyErrors = {};

  if (!f.phone.trim())
    e.phone = "Enter a phone number the employer can reach you on";
  else if (!PHONE_RE.test(normalizePhone(f.phone)))
    e.phone = "Phone must be 8-14 digits, optionally starting with +";

  if (f.currentLocation.length > LOCATION_MAX)
    e.currentLocation = `Keep it under ${LOCATION_MAX} characters`;

  if (f.expectedSalary.trim()) {
    const n = Number(f.expectedSalary);
    if (!Number.isFinite(n) || n < 0)
      e.expectedSalary = "Enter a valid annual amount";
    else if (n >= 1e10) e.expectedSalary = "That amount is too large";
  }

  if (f.availableFrom && f.availableFrom < todayISO())
    e.availableFrom = "Choose today or a future date";

  return e;
}

export function validateResume(f: ApplyFormData): ApplyErrors {
  const e: ApplyErrors = {};
  if (!f.resumeName.trim()) e.resumeName = "Upload your resume to continue";
  if (f.note.length > NOTE_MAX)
    e.note = `Keep your message under ${NOTE_MAX} characters`;
  return e;
}

export const formatINR = (n: number) =>
  `₹${new Intl.NumberFormat("en-IN").format(n)}`;
