export interface Course {
  id: number;
  name: string;
  description: string;
  googleDriveFolderUrl: string | null;
  coverThumbnailUrl: string;
  videoCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CoursePayload {
  name: string;
  description: string;
  googleDriveFolderUrl?: string;
  isActive: boolean;
}

export interface DriveFolderImportPayload {
  folderUrl: string;
  courseName?: string;
  isActive: boolean;
}

export interface DriveFolderImportResponse {
  courseId: number;
  courseName: string;
  importedCount: number;
}
