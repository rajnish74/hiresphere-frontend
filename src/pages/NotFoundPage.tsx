import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export const NotFoundPage: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-surface-50 p-6">
    <div className="max-w-md space-y-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <Compass className="h-7 w-7" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
        Error 404
      </p>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        This page does not exist
      </h1>
      <p className="text-sm text-slate-500">
        The link may be old or mistyped. Let&apos;s get you back on track.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          to="/"
          className="rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700"
        >
          Go home
        </Link>
        <Link
          to="/jobs"
          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Browse jobs
        </Link>
      </div>
    </div>
  </div>
);
