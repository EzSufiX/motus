export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export type UserRole = 'admin' | 'coach' | 'athlete';

export type Status = 'active' | 'inactive' | 'pending' | 'completed';
