export type WorkoutCategory =
  | "strength"
  | "cardio"
  | "flexibility"
  | "sports"
  | "other";

export interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  duration?: number; // in seconds
  weight?: number; // in kg
  distance?: number; // in km
  notes?: string;
  completed: boolean;
}

export interface Workout {
  id?: string;
  title: string;
  description?: string;
  category: WorkoutCategory;
  exercises: Exercise[];
  estimatedDuration: number; // in minutes
  difficulty: "beginner" | "intermediate" | "advanced";
  targetMuscleGroups: string[];
  completed: boolean;
  completedAt?: Date | null;
  createdAt: Date;
  userId: string;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  category: WorkoutCategory;
  exercises: Omit<Exercise, "id" | "completed">[];
  estimatedDuration: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  targetMuscleGroups: string[];
  description?: string;
}

export interface WorkoutStats {
  totalWorkouts: number;
  completedWorkouts: number;
  thisWeekWorkouts: number;
  streak: number;
  categoryBreakdown: Record<WorkoutCategory, number>;
}

export const WORKOUT_CATEGORIES: {
  value: WorkoutCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  {
    value: "strength",
    label: "Strength",
    icon: "barbell-outline",
    color: "#ef4444",
  },
  { value: "cardio", label: "Cardio", icon: "heart-outline", color: "#f59e0b" },
  {
    value: "flexibility",
    label: "Flexibility",
    icon: "body-outline",
    color: "#10b981",
  },
  {
    value: "sports",
    label: "Sports",
    icon: "football-outline",
    color: "#3b82f6",
  },
  { value: "other", label: "Other", icon: "fitness-outline", color: "#8b5cf6" },
];

export const DIFFICULTY_LEVELS = [
  { value: "beginner", label: "Beginner", color: "#10b981" },
  { value: "intermediate", label: "Intermediate", color: "#f59e0b" },
  { value: "advanced", label: "Advanced", color: "#ef4444" },
] as const;

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Core",
  "Legs",
  "Glutes",
  "Full Body",
];

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "template1",
    name: "Quick Morning Cardio",
    category: "cardio",
    exercises: [
      { name: "Jumping Jacks", duration: 60, completed: false },
      { name: "High Knees", duration: 45, completed: false },
      { name: "Burpees", reps: 10, completed: false },
      { name: "Mountain Climbers", duration: 30, completed: false },
    ],
    estimatedDuration: 15,
    difficulty: "beginner",
    targetMuscleGroups: ["Full Body"],
    description: "A quick cardio session to start your day with energy",
  },
  {
    id: "template2",
    name: "Upper Body Strength",
    category: "strength",
    exercises: [
      { name: "Push-ups", sets: 3, reps: 12, completed: false },
      { name: "Pull-ups", sets: 3, reps: 8, completed: false },
      {
        name: "Dumbbell Rows",
        sets: 3,
        reps: 10,
        weight: 15,
        completed: false,
      },
      {
        name: "Shoulder Press",
        sets: 3,
        reps: 10,
        weight: 12,
        completed: false,
      },
    ],
    estimatedDuration: 45,
    difficulty: "intermediate",
    targetMuscleGroups: ["Chest", "Back", "Arms", "Shoulders"],
  },
  {
    id: "template3",
    name: "Flexibility & Stretching",
    category: "flexibility",
    exercises: [
      { name: "Child Pose", duration: 60, completed: false },
      { name: "Downward Dog", duration: 45, completed: false },
      { name: "Hip Flexor Stretch", duration: 30, completed: false },
      { name: "Hamstring Stretch", duration: 30, completed: false },
    ],
    estimatedDuration: 20,
    difficulty: "beginner",
    targetMuscleGroups: ["Full Body"],
    description: "Gentle stretching routine for flexibility and recovery",
  },
];
