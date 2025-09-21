import { db } from "@/firebase";
import { Workout, Exercise } from "@/types/workout";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

export const workoutRef = collection(db, "workouts");

export const createWorkout = async (
  workout: Omit<Workout, "id" | "createdAt">
): Promise<string> => {
  try {
    const workoutData = {
      ...workout,
      createdAt: serverTimestamp(),
      completedAt: workout.completed ? serverTimestamp() : null,
    };

    const docRef = await addDoc(workoutRef, workoutData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating workout:", error);
    throw new Error("Failed to create workout");
  }
};

export const updateWorkout = async (
  id: string,
  updates: Partial<Workout>
): Promise<void> => {
  try {
    const workoutDoc = doc(db, "workouts", id);
    const updateData: any = { ...updates };

    if (updates.completed !== undefined) {
      updateData.completedAt = updates.completed ? serverTimestamp() : null;
    }

    await updateDoc(workoutDoc, updateData);
  } catch (error) {
    console.error("Error updating workout:", error);
    throw new Error("Failed to update workout");
  }
};

export const deleteWorkout = async (id: string): Promise<void> => {
  try {
    if (!id) throw new Error("Workout ID is required for deletion");
    const workoutDoc = doc(db, "workouts", id);
    await deleteDoc(workoutDoc);
  } catch (error) {
    console.error("Error deleting workout:", error);
    throw new Error("Failed to delete workout");
  }
};

export const getWorkout = async (id: string): Promise<Workout | null> => {
  try {
    const workoutDoc = doc(db, "workouts", id);
    const snapshot = await getDoc(workoutDoc);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      completedAt: data.completedAt?.toDate?.() || null,
    } as Workout;
  } catch (error) {
    console.error("Error fetching workout:", error);
    throw new Error("Failed to fetch workout");
  }
};

export const getUserWorkouts = async (userId: string): Promise<Workout[]> => {
  try {
    const q = query(
      workoutRef,
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        completedAt: data.completedAt?.toDate?.() || null,
      } as Workout;
    });
  } catch (error) {
    console.error("Error fetching user workouts:", error);
    throw new Error("Failed to fetch workouts");
  }
};

export const completeWorkout = async (id: string): Promise<void> => {
  try {
    await updateWorkout(id, {
      completed: true,
      completedAt: new Date(),
    });
  } catch (error) {
    console.error("Error completing workout:", error);
    throw new Error("Failed to complete workout");
  }
};

export const updateExerciseProgress = async (
  workoutId: string,
  exerciseId: string,
  updates: Partial<Exercise>
): Promise<void> => {
  try {
    const workout = await getWorkout(workoutId);
    if (!workout) throw new Error("Workout not found");

    const updatedExercises = workout.exercises.map((exercise) =>
      exercise.id === exerciseId ? { ...exercise, ...updates } : exercise
    );

    await updateWorkout(workoutId, { exercises: updatedExercises });
  } catch (error) {
    console.error("Error updating exercise:", error);
    throw new Error("Failed to update exercise progress");
  }
};

export const duplicateWorkout = async (
  id: string,
  userId: string
): Promise<string> => {
  try {
    const originalWorkout = await getWorkout(id);
    if (!originalWorkout) throw new Error("Workout not found");

    const duplicatedWorkout: Omit<Workout, "id" | "createdAt"> = {
      ...originalWorkout,
      title: `${originalWorkout.title} (Copy)`,
      completed: false,
      completedAt: null,
      userId,
      exercises: originalWorkout.exercises.map((exercise) => ({
        ...exercise,
        completed: false,
      })),
    };

    return await createWorkout(duplicatedWorkout);
  } catch (error) {
    console.error("Error duplicating workout:", error);
    throw new Error("Failed to duplicate workout");
  }
};
