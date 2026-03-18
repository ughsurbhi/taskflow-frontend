export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export interface User { id: string; name: string; email: string; }
export interface Task { id: string; title: string; description?: string | null; status: TaskStatus; priority: Priority; dueDate?: string | null; createdAt: string; updatedAt: string; userId: string; }
export interface AuthTokens { accessToken: string; refreshToken: string; }
export interface AuthResponse { user: User; accessToken: string; refreshToken: string; }
export interface ApiResponse<T> { success: boolean; message: string; data: T; }
export interface PaginatedResponse<T> { success: boolean; data: T[]; pagination: { total: number; page: number; limit: number; totalPages: number; hasNext: boolean; hasPrev: boolean; }; }
export interface TaskFilters { status?: TaskStatus | ''; priority?: Priority | ''; search?: string; page?: number; limit?: number; }
export type CreateTaskInput = { title: string; description?: string; status?: TaskStatus; priority?: Priority; dueDate?: string | null; };
export type UpdateTaskInput = Partial<CreateTaskInput>;
