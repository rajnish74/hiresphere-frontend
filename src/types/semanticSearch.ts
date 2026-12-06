export interface SemanticJobResultDTO {
  jobId: number;
  title: string;
  companyName: string;
  location: string;
  workMode: string;
  jobType: string;
  skills: string[];
  semanticScorePct: number;
  keywordScorePct: number;
  hybridScorePct: number;
  embeddingModel: string;
}
