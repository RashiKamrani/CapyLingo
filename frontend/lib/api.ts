const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8001";

export interface Profile {
  id: number;
  username: string;
  xp: number;
  streak: number;
  hearts: number;
  gems: number;
  daily_goal: number;
  daily_xp: number;
  completed_lessons: number;
  achievements: string[];
  perfect_lessons?: number;
  goal_days?: number;
}

export type Status =
  | "completed"
  | "available"
  | "locked";

export interface Lesson {
  id: number;
  title: string;
  status: Status;
  xp_reward: number;
}

export interface Skill {
  id: number;
  title: string;
  status: Status;
  completed: number;
  total_lessons: number;
  progress: number;
  lessons: Lesson[];
}

export interface Unit {
  id: number;
  title: string;
  description: string;
  skills: Skill[];
}

export interface LearningPath {
  course: string;
  units: Unit[];
}

export interface LeaderboardUser {
  rank: number;
  username: string;
  xp: number;
  is_current_user: boolean;
}

// LESSON PLAYER TYPES

export type Answer =
  | string
  | string[]
  | Record<string, string>;

export interface Exercise {
  id: number;
  type:
    | "multiple_choice"
    | "word_bank"
    | "match_pairs"
    | "fill_blank"
    | "type_answer";
  question: string;
  options:
    | string[]
    | { left: string[]; right: string[] }
    | null;
}

export interface Attempt {
  attempt_id: number;
  lesson_id: number;
  status: "in_progress" | "completed" | "failed";
  current_question: number;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  hearts: number;
  xp_earned: number;
  exercise: Exercise | null;
}

export interface Feedback {
  correct: boolean;
  correct_answer: Answer;
  message: string;
  attempt: Attempt;
  profile: Profile;
}

// COMMON API FUNCTION

export async function api<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      cache: "no-store",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Something went wrong"
    );
  }

  return data as T;
}

// DASHBOARD APIs

export const getProfile = () =>
  api<Profile>("/api/profile");

export const getLearningPath = () =>
  api<LearningPath>("/api/path");

export const getLeaderboard = () =>
  api<LeaderboardUser[]>("/api/leaderboard");

// HEART REFILL API

export const refillHearts = () =>
  api<{ message: string; profile: Profile }>(
    "/api/hearts/refill",
    {
      method: "POST",
    }
  );

// START LESSON API

export const startLesson = (lessonId: number) =>
  api<Attempt>(
    `/api/lessons/${lessonId}/start`,
    {
      method: "POST",
    }
  );

// SUBMIT ANSWER API

export const submitAnswer = (
  attemptId: number,
  exerciseId: number,
  answer: Answer
) =>
  api<Feedback>(
    `/api/attempts/${attemptId}/answer`,
    {
      method: "POST",
      body: JSON.stringify({
        exercise_id: exerciseId,
        answer,
      }),
    }
  );