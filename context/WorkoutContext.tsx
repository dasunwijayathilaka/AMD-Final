import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { useAuth } from "./AuthContext";
import { Workout, WorkoutStats, WorkoutCategory } from "@/types/workout";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
} from "firebase/firestore";
import { db } from "@/firebase";

interface WorkoutContextType {
  workouts: Workout[];
  stats: WorkoutStats;
  selectedCategory: WorkoutCategory | "all";
  setSelectedCategory: (category: WorkoutCategory | "all") => void;
  refreshWorkouts: () => void;
  loading: boolean;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export const WorkoutProvider = ({ children }: { children: ReactNode }) => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<
    WorkoutCategory | "all"
  >("all");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Calculate workout statistics
  const calculateStats = (workouts: Workout[]): WorkoutStats => {
    const totalWorkouts = workouts.length;
    const completedWorkouts = workouts.filter((w) => w.completed).length;
    const thisWeek = workouts.filter((w) => {
      const workoutDate = new Date(w.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return workoutDate >= weekAgo;
    }).length;

    const categoryStats = workouts.reduce(
      (acc, workout) => {
        acc[workout.category] = (acc[workout.category] || 0) + 1;
        return acc;
      },
      {} as Record<WorkoutCategory, number>
    );

    return {
      totalWorkouts,
      completedWorkouts,
      thisWeekWorkouts: thisWeek,
      streak: calculateStreak(workouts),
      categoryBreakdown: categoryStats,
    };
  };

  const calculateStreak = (workouts: Workout[]): number => {
    const completedWorkouts = workouts
      .filter((w) => w.completed)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    if (completedWorkouts.length === 0) return 0;

    let streak = 1;
    let currentDate = new Date(completedWorkouts[0].createdAt);

    for (let i = 1; i < completedWorkouts.length; i++) {
      const workoutDate = new Date(completedWorkouts[i].createdAt);
      const daysDiff = Math.floor(
        (currentDate.getTime() - workoutDate.getTime()) / (1000 * 3600 * 24)
      );

      if (daysDiff === 1) {
        streak++;
        currentDate = workoutDate;
      } else {
        break;
      }
    }

    return streak;
  };

  const stats = calculateStats(workouts);

  useEffect(() => {
    if (!user) {
      setWorkouts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const workoutRef = collection(db, "workouts");
    const q = query(
      workoutRef,
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workoutList = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          completedAt: data.completedAt?.toDate?.() || null,
        } as Workout;
      });

      setWorkouts(workoutList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const refreshWorkouts = () => {
    // This will trigger the useEffect above
    if (user) {
      setLoading(true);
    }
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        stats,
        selectedCategory,
        setSelectedCategory,
        refreshWorkouts,
        loading,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};

export const useWorkout = () => {
  const context = useContext(WorkoutContext);
  if (!context)
    throw new Error("useWorkout must be used within WorkoutProvider");
  return context;
};
