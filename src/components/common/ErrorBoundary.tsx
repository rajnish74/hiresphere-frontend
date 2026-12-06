import React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface State {
  hasError: boolean;
}

/** Last line of defence: one crashing component must not white-screen the app. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // TODO: send to Sentry/LogRocket in production.
    console.error("Unhandled UI error", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50 p-6">
        <div className="max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            Something broke on our side
          </h1>
          <p className="text-xs text-slate-500">
            The page hit an unexpected error. Reloading usually fixes it.
          </p>
          <Button onClick={() => window.location.assign("/")} className="cursor-pointer">
            Back to home
          </Button>
        </div>
      </div>
    );
  }
}
