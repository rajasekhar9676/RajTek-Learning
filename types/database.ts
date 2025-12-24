export type UserRole = 'student' | 'instructor' | 'admin';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type LessonType = 'video' | 'live' | 'reading' | 'assignment';
export type SessionStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type MaterialType = 'documentation' | 'pdf' | 'code' | 'cheatsheet' | 'link';
export type SubmissionStatus = 'submitted' | 'reviewing' | 'approved' | 'needs_revision';

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  skills: string[];
  experience_years: number | null;
  company: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  instructor_id: string;
  category: string;
  difficulty_level: DifficultyLevel;
  duration_hours: number | null;
  price: number;
  is_free: boolean;
  is_published: boolean;
  rating: number | null;
  total_students: number;
  created_at: string;
  updated_at: string;
  instructor?: UserProfile;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  lesson_type: LessonType;
  video_url: string | null;
  video_duration: number | null;
  content: string | null;
  order_index: number;
  is_preview: boolean;
  created_at: string;
  updated_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
  progress_percentage: number;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  watch_time: number;
  last_position: number;
  completed_at: string | null;
}

export interface LiveSession {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  instructor_id: string;
  scheduled_at: string;
  duration_minutes: number | null;
  meeting_url: string | null;
  meeting_id: string | null;
  status: SessionStatus;
  recording_url: string | null;
  max_participants: number | null;
  created_at: string;
}

export interface Material {
  id: string;
  course_id: string;
  title: string;
  material_type: MaterialType;
  content: string | null;
  file_url: string | null;
  download_count: number;
  created_at: string;
}

export interface Checklist {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  items: ChecklistItem[];
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed?: boolean;
}

export interface InterviewQuestion {
  id: string;
  title: string;
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  technology: string | null;
  answer: string | null;
  code_example: string | null;
  company: string | null;
  views: number;
  created_at: string;
}

export interface Project {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  requirements: string | null;
  starter_code_url: string | null;
  difficulty: DifficultyLevel;
  estimated_hours: number | null;
  created_at: string;
}

export interface ProjectSubmission {
  id: string;
  project_id: string;
  user_id: string;
  submission_url: string | null;
  code_url: string | null;
  status: SubmissionStatus;
  feedback: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  submitted_at: string;
}

export interface Discussion {
  id: string;
  course_id: string;
  user_id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  views: number;
  created_at: string;
  updated_at: string;
  user?: UserProfile;
}

export interface DiscussionReply {
  id: string;
  discussion_id: string;
  user_id: string;
  content: string;
  is_solution: boolean;
  created_at: string;
  updated_at: string;
  user?: UserProfile;
}



