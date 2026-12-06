import React from "react";
import { Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { recruiterService } from "@/services/recruiterService";
import { PageLoader, ErrorState } from "@/components/common/states";
import { getErrorMessage } from "@/lib/errors";

/**
 * Target of the "/recruiter/applications/{id}" link in notification emails.
 * Resolves the application to its job and lands on that job's pipeline.
 */
export const RecruiterApplicationRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["recruiter", "application", id],
    queryFn: () => recruiterService.getApplicationDetail(id as string),
    enabled: Boolean(id),
  });

  if (isLoading) return <PageLoader label="Opening application..." />;
  if (error)
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />;

  const jobId = data?.data?.jobId;
  return jobId ? (
    <Navigate to={`/recruiter/jobs/${jobId}/pipeline?application=${id}`} replace />
  ) : (
    <Navigate to="/recruiter/dashboard" replace />
  );
};

/** "/recruiter/jobs/{id}" -> that job's pipeline board. */
export const RecruiterJobRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/recruiter/jobs/${id}/pipeline`} replace />;
};

/** "/applications/{id}" -> My Applications with that item's timeline open. */
export const CandidateApplicationRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/applications?open=${id}`} replace />;
};
