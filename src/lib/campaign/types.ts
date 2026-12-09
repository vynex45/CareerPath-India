export type CampaignStatus = "scheduled" | "active" | "expired" | "disabled";

export interface FreeAccessCampaignConfig {
  enabled: boolean;
  startDate: string; // ISO 8601 timestamp
  endDate: string; // ISO 8601 timestamp
  expiredMessage: string;
  updatedAt: string;
}

export interface CampaignEvaluation {
  config: FreeAccessCampaignConfig;
  status: CampaignStatus;
  isFreeAccessActive: boolean;
  isExpired: boolean;
  isScheduled: boolean;
  daysRemaining: number;
  dbSynced: boolean;
}

export interface CampaignStats {
  totalRegisteredUsers: number;
  newUsersDuringCampaign: number;
  activeUsersDuringCampaign: number;
  trackedCampaignUsers: number;
  source: "rpc" | "directory" | "unavailable";
}
