export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'needs_revision';
export type UserRole = 'teacher' | 'student';

export interface Review {
  id: string;
  title: string;
  studentName: string;
  content: string;
  status: ReviewStatus;
  createdAt: string;
  teacherComment?: string;
}