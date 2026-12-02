import { Navigate, createBrowserRouter } from "react-router-dom";

// ============================================================
// PUBLIC PAGES
// ============================================================

import LandingPage from "@/pages/LandingPage";

import LoginForm from "@/features/auth/components/LoginForm";
import RegisterForm from "@/features/auth/components/RegisterForm";

// ============================================================
// PROTECTED PAGES
// ============================================================

import DashboardPage from "@/features/dashboard/DashboardPage";
import ProgressPage from "@/features/progress/ProgressPage";

import ProfilePage from "@/pages/ProfilePage";
import QuestsPage from "@/pages/QuestsPage";
import WorkoutsPage from "@/pages/WorkoutsPage";
import HabitsPage from "@/pages/HabitsPage";
import LeaderboardPage from "@/pages/LeaderboardPage";

// ============================================================
// AUTH GUARD
// ============================================================

import ProtectedRoute from "./ProtectedRoute";

// ============================================================
// ROUTER
// ============================================================

export const router = createBrowserRouter([
  // ==========================================================
  // PUBLIC ROUTES
  // ==========================================================

  {
    path: "/",
    element: <LandingPage />,
  },

  {
    path: "/login",
    element: <LoginForm />,
  },

  {
    path: "/register",
    element: <RegisterForm />,
  },

  // ==========================================================
  // PROTECTED ROUTES
  // ==========================================================

  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/progress",
    element: (
      <ProtectedRoute>
        <ProgressPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/workouts",
    element: (
      <ProtectedRoute>
        <WorkoutsPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/quests",
    element: (
      <ProtectedRoute>
        <QuestsPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/habits",
    element: (
      <ProtectedRoute>
        <HabitsPage />
      </ProtectedRoute>
    ),
  },

  // ==========================================================
  // LEADERBOARD
  // ==========================================================

  {
    path: "/leaderboard",
    element: (
      <ProtectedRoute>
        <LeaderboardPage />
      </ProtectedRoute>
    ),
  },

  // ==========================================================
  // FALLBACK
  // ==========================================================

  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);