import type { Database } from "./insforge";

// Full job row as stored in the DB, used by the job details page.
export type JobDetail = Database["public"]["Tables"]["jobs"]["Row"];

// Structured company research dossier saved to jobs.company_research (jsonb).
// Populated by the Feature 13 research agent; null until then.
export interface CompanyResearch {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  sources: string[];
}
