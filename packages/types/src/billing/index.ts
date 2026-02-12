export type PlanTier = "FREE" | "PRO" | "ENTERPRISE";

export interface PlanLimits {
  monthlyAiTokens: number;
  projectsLimit: number;
  keywordsLimit: number;
}
