export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  full_name: string;
  xp: number;
  level: number;
  streak: number;
  account_tier: string;
  rank_change?: number | null;
  period_xp?: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  limit?: number;
  offset?: number;
}