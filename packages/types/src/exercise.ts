export interface Exercise {
  id: string;
  name: string;
  description?: string;
  sets: number;
  reps: number;
  weight?: number; // in kg
  duration?: number; // in seconds
  restTime: number; // in seconds
  notes?: string;
}

export type ExerciseType = 'strength' | 'cardio' | 'flexibility' | 'balance';

export interface ExerciseTemplate {
  id: string;
  name: string;
  type: ExerciseType;
  description?: string;
  muscleGroups: string[];
  equipment: string[];
  defaultSets: number;
  defaultReps: number;
  defaultRestTime: number;
}
