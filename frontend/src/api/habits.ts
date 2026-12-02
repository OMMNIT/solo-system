import apiClient from "@/api/axios";

// ============================================================
// TYPES
// ============================================================

export interface Habit {
  id: number;
  title: string;
  description: string | null;
  category: string;
  habit_type: string;
  xp_reward: number;
  required_duration_minutes: number;
  allowed_start_time: string | null;
  allowed_end_time: string | null;
  is_preset: boolean;
  is_premium: boolean;
  is_active: boolean;
  created_at: string;
}

export interface UserHabit {
  id: number;
  user_id: number;
  habit_id: number;
  status: string;

  commitment_started_at: string;
  commitment_ends_at: string;

  current_streak: number;
  longest_streak: number;

  last_completed_date: string | null;
  total_completions: number;

  created_at: string;
  updated_at: string;

  habit: Habit;
}

export interface HabitCreateRequest {
  title: string;
  description?: string | null;
  category: string;
  habit_type: string;
  required_duration_minutes: number;
  allowed_start_time?: string | null;
  allowed_end_time?: string | null;
}

export interface HabitUpdateRequest {
  title?: string;
  description?: string | null;
  category?: string;
  required_duration_minutes?: number;
  allowed_start_time?: string | null;
  allowed_end_time?: string | null;
}

export interface HabitCompleteRequest {
  duration_minutes: number;
  started_at?: string | null;
}

export interface HabitCompletion {
  id: number;
  user_id: number;
  user_habit_id: number;
  completion_date: string;
  started_at: string | null;
  completed_at: string;
  duration_minutes: number;
  xp_earned: number;
}

export interface HabitCompletionResponse {
  message: string;
  xp_earned: number;

  habit_completion: HabitCompletion;

  current_streak: number;
  longest_streak: number;
  total_completions: number;

  total_xp: number;
  level: number;
}

export interface HabitSummary {
  total_habits: number;
  active_habits: number;
  completed_today: number;
  current_best_streak: number;
  total_completions: number;
}

// ============================================================
// GET ACTIVE HABITS
// ============================================================

export const getActiveHabits = async (): Promise<UserHabit[]> => {
  const response = await apiClient.get<UserHabit[]>(
    "/habits"
  );

  return response.data;
};

// ============================================================
// CREATE HABIT
// ============================================================

export const createHabit = async (
  data: HabitCreateRequest
): Promise<UserHabit> => {
  const response = await apiClient.post<UserHabit>(
    "/habits",
    data
  );

  return response.data;
};

// ============================================================
// START HABIT
// ============================================================

export const startHabit = async (
  userHabitId: number
): Promise<UserHabit> => {
  const response = await apiClient.post<UserHabit>(
    `/habits/${userHabitId}/start`
  );

  return response.data;
};

// ============================================================
// COMPLETE HABIT
// ============================================================

export const completeHabit = async (
  userHabitId: number,
  data: HabitCompleteRequest
): Promise<HabitCompletionResponse> => {
  const response =
    await apiClient.post<HabitCompletionResponse>(
      `/habits/${userHabitId}/complete`,
      data
    );

  return response.data;
};

// ============================================================
// UPDATE HABIT
// ============================================================

export const updateHabit = async (
  userHabitId: number,
  data: HabitUpdateRequest
): Promise<UserHabit> => {
  const response = await apiClient.patch<UserHabit>(
    `/habits/${userHabitId}`,
    data
  );

  return response.data;
};

// ============================================================
// PAUSE HABIT
// ============================================================

export const pauseHabit = async (
  userHabitId: number
): Promise<UserHabit> => {
  const response = await apiClient.post<UserHabit>(
    `/habits/${userHabitId}/pause`
  );

  return response.data;
};

// ============================================================
// RESUME HABIT
// ============================================================

export const resumeHabit = async (
  userHabitId: number
): Promise<UserHabit> => {
  const response = await apiClient.post<UserHabit>(
    `/habits/${userHabitId}/resume`
  );

  return response.data;
};

// ============================================================
// ABANDON HABIT
// ============================================================

export const abandonHabit = async (
  userHabitId: number
): Promise<UserHabit> => {
  const response = await apiClient.post<UserHabit>(
    `/habits/${userHabitId}/abandon`
  );

  return response.data;
};

// ============================================================
// HABIT HISTORY
// ============================================================

export const getHabitHistory = async (
  userHabitId: number
): Promise<HabitCompletion[]> => {
  const response =
    await apiClient.get<HabitCompletion[]>(
      `/habits/${userHabitId}/history`
    );

  return response.data;
};

// ============================================================
// HABIT SUMMARY
// ============================================================

export const getHabitSummary =
  async (): Promise<HabitSummary> => {
    const response =
      await apiClient.get<HabitSummary>(
        "/habits/summary"
      );

    return response.data;
  };