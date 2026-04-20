export interface Video {
  id: number;
  title: string;
  description: string;
  googleDriveUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  category: string;
  courseId: number;
  courseName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface VideoPayload {
  title: string;
  description: string;
  googleDriveUrl: string;
  thumbnailUrl: string;
  category: string;
  courseId: number;
  isActive: boolean;
}
