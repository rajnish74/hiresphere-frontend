import { apiClient } from "@/services/apiClient";

export interface TenantSecurityPostureDto {
  tenantCode: string;
  companyId: number;
  companyName: string;
  verified: boolean;
  isolationMode: string;
  mdcTracingEnabled: boolean;
  rbacEnforced: boolean;
  scopedJobsCount: number;
  scopedApplicationsCount: number;
  scopedInterviewsCount: number;
  checkedAt: string;
}

export const tenantSecurityService = {
  async getPosture(): Promise<TenantSecurityPostureDto> {
    const res = await apiClient.get<{ data: TenantSecurityPostureDto }>(
      "/recruiter/tenant/security-posture",
    );
    return res.data.data;
  },
};
