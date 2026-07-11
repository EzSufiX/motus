import { Status } from './common';
import { Exercise } from './exercise';

export interface Workout {
  id: string;
  name: string;
  description?: string;
  exercises: Exercise[];
  duration: number; // in minutes
  status: Status;
  scheduledDate: string;
  completedDate?: string;
  coachId: string;
  athleteId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkoutData {
  name: string;
  description?: string;
  exercises: Omit<Exercise, 'id'>[];
  duration: number;
  scheduledDate: string;
  athleteId: string;
}

export interface UpdateWorkoutData {
  name?: string;
  description?: string;
  exercises?: Exercise[];
  duration?: number;
  scheduledDate?: string;
  status?: Status;
}
