import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useSaveJob } from "./useSaveJob";

export type ApplyMode = "guest" | "employer" | "applied" | "can-apply";

interface JobRef {
  id: number | string;
  applicationStatus?: string | null;
  isSaved: boolean;
}

/**
 * One place for "what can this viewer do on a job?":
 *  - guest      -> actions send them to login and bring them back
 *  - employer   -> cannot apply or save (previously saw a working Apply button)
 *  - applied    -> sees status + Track
 *  - can-apply  -> Apply / Save
 */
export function useJobActions(job: JobRef) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const save = useSaveJob();

  const mode: ApplyMode = !isAuthenticated
    ? "guest"
    : user?.role !== "CANDIDATE"
      ? "employer"
      : job.applicationStatus
        ? "applied"
        : "can-apply";

  const goLogin = (back: string) =>
    navigate(`/login?redirect=${encodeURIComponent(back)}`);

  const apply = () => {
    const target = `/jobs/${job.id}/apply`;
    if (mode === "guest") goLogin(target);
    else navigate(target);
  };

  const toggleSave = () => {
    if (mode === "guest") {
      toast.info("Sign in to save jobs");
      goLogin(`/jobs/${job.id}`);
      return;
    }
    if (mode === "employer") {
      toast.info("Saving jobs is available on candidate accounts");
      return;
    }
    save.mutate({ jobId: Number(job.id), save: !job.isSaved });
  };

  return { mode, apply, toggleSave, track: () => navigate("/applications") };
}
