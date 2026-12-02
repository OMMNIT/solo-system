import apiClient from "./axios";
import type { LeaderboardResponse } from "@/types/leaderboard";

export type LeaderboardPeriod = "all" | "weekly" | "monthly";

export async function getLeaderboard(
  period: LeaderboardPeriod = "all",
  limit: number = 50,
  offset: number = 0
): Promise<LeaderboardResponse> {
  const response = await apiClient.get<LeaderboardResponse>(
    "/leaderboard",
    {
      params: {
        period,
        limit,
        offset,
      },
    }
  );

  return response.data;
}