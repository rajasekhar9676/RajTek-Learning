# Technical Architecture - Learning Platform

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend Layer                        │
│  Next.js 14 (App Router) + TypeScript + Tailwind CSS        │
│  - Server Components (SEO optimized)                        │
│  - Client Components (Interactive features)                 │
│  - API Routes (Backend endpoints)                           │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                               │
│  Next.js API Routes / Server Actions                        │
│  - RESTful endpoints                                         │
│  - Authentication middleware                                 │
│  - Rate limiting                                             │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    Services Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Supabase   │  │  Video API   │  │  Live Stream │      │
│  │  (Database)  │  │   (Mux/CF)   │  │  (Daily.co)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Storage    │  │    Email     │  │   Analytics  │      │
│  │ (Cloudflare) │  │  (Resend)    │  │  (Custom)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema (Supabase PostgreSQL)

### Core Tables

```sql
-- Users & Authentication (handled by Supabase Auth)
-- Additional user profile data
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  role TEXT CHECK (role IN ('student', 'instructor', 'admin')),
  skills TEXT[],
  experience_years INTEGER,
  company TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Courses
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  instructor_id UUID REFERENCES user_profiles(id),
  category TEXT NOT NULL,
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  duration_hours INTEGER,
  price DECIMAL(10,2) DEFAULT 0,
  is_free BOOLEAN DEFAULT true,
  is_published BOOLEAN DEFAULT false,
  rating DECIMAL(3,2),
  total_students INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Course Modules
CREATE TABLE course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Lessons
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES course_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  lesson_type TEXT CHECK (lesson_type IN ('video', 'live', 'reading', 'assignment')),
  video_url TEXT,
  video_duration INTEGER, -- in seconds
  content TEXT, -- markdown content
  order_index INTEGER NOT NULL,
  is_preview BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enrollments
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  course_id UUID REFERENCES courses(id),
  enrolled_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  progress_percentage INTEGER DEFAULT 0,
  UNIQUE(user_id, course_id)
);

-- Lesson Progress
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  lesson_id UUID REFERENCES lessons(id),
  completed BOOLEAN DEFAULT false,
  watch_time INTEGER DEFAULT 0, -- seconds watched
  last_position INTEGER DEFAULT 0, -- video position
  completed_at TIMESTAMP,
  UNIQUE(user_id, lesson_id)
);

-- Live Sessions
CREATE TABLE live_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id),
  title TEXT NOT NULL,
  description TEXT,
  instructor_id UUID REFERENCES user_profiles(id),
  scheduled_at TIMESTAMP NOT NULL,
  duration_minutes INTEGER,
  meeting_url TEXT,
  meeting_id TEXT,
  status TEXT CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  recording_url TEXT,
  max_participants INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Session Participants
CREATE TABLE session_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES live_sessions(id),
  user_id UUID REFERENCES user_profiles(id),
  joined_at TIMESTAMP,
  left_at TIMESTAMP,
  attendance_duration INTEGER, -- minutes
  UNIQUE(session_id, user_id)
);

-- Learning Materials
CREATE TABLE materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id),
  title TEXT NOT NULL,
  material_type TEXT CHECK (material_type IN ('documentation', 'pdf', 'code', 'cheatsheet', 'link')),
  content TEXT, -- markdown or text
  file_url TEXT,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Checklists
CREATE TABLE checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id),
  title TEXT NOT NULL,
  description TEXT,
  items JSONB NOT NULL, -- array of checklist items
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Checklist Progress
CREATE TABLE checklist_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  checklist_id UUID REFERENCES checklists(id),
  completed_items JSONB, -- array of completed item IDs
  completed_at TIMESTAMP,
  UNIQUE(user_id, checklist_id)
);

-- Interview Questions
CREATE TABLE interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  question TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  technology TEXT, -- e.g., 'JavaScript', 'React', 'Node.js'
  answer TEXT, -- detailed answer
  code_example TEXT,
  company TEXT, -- if company-specific
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id),
  title TEXT NOT NULL,
  description TEXT,
  requirements TEXT, -- markdown
  starter_code_url TEXT,
  difficulty TEXT,
  estimated_hours INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Project Submissions
CREATE TABLE project_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id),
  user_id UUID REFERENCES user_profiles(id),
  submission_url TEXT, -- GitHub repo or deployed link
  code_url TEXT,
  status TEXT CHECK (status IN ('submitted', 'reviewing', 'approved', 'needs_revision')),
  feedback TEXT,
  reviewed_by UUID REFERENCES user_profiles(id),
  reviewed_at TIMESTAMP,
  submitted_at TIMESTAMP DEFAULT NOW()
);

-- Discussions/Forum
CREATE TABLE discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id),
  user_id UUID REFERENCES user_profiles(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Discussion Replies
CREATE TABLE discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  content TEXT NOT NULL,
  is_solution BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  link TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints Structure

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - List all courses (with filters)
- `GET /api/courses/[id]` - Get course details
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/[id]` - Update course
- `DELETE /api/courses/[id]` - Delete course

### Enrollments
- `POST /api/enrollments` - Enroll in course
- `GET /api/enrollments` - Get user enrollments
- `GET /api/enrollments/[courseId]/progress` - Get progress

### Lessons
- `GET /api/courses/[id]/lessons` - Get course lessons
- `GET /api/lessons/[id]` - Get lesson details
- `POST /api/lessons/[id]/progress` - Update lesson progress

### Live Sessions
- `GET /api/live-sessions` - List upcoming sessions
- `GET /api/live-sessions/[id]` - Get session details
- `POST /api/live-sessions/[id]/join` - Join session
- `POST /api/live-sessions` - Create session (instructor)

### Materials
- `GET /api/courses/[id]/materials` - Get course materials
- `GET /api/materials/[id]` - Download material

### Interview Questions
- `GET /api/interview-questions` - List questions (with filters)
- `GET /api/interview-questions/[id]` - Get question details
- `POST /api/interview-questions` - Add question (instructor)

### Projects
- `GET /api/courses/[id]/projects` - Get course projects
- `POST /api/projects/[id]/submit` - Submit project
- `GET /api/submissions` - Get user submissions

### Discussions
- `GET /api/courses/[id]/discussions` - Get course discussions
- `POST /api/discussions` - Create discussion
- `POST /api/discussions/[id]/replies` - Reply to discussion

## Frontend Component Structure

```
/components
  /ui              # Shadcn components
  /layout          # Layout components
  /course          # Course-related components
    CourseCard.tsx
    CoursePlayer.tsx
    LessonList.tsx
  /live            # Live session components
    LiveSessionCard.tsx
    LivePlayer.tsx
  /materials       # Material components
    MaterialViewer.tsx
    Checklist.tsx
  /interview       # Interview prep components
    QuestionCard.tsx
    QuestionViewer.tsx
  /project         # Project components
    ProjectCard.tsx
    SubmissionForm.tsx
  /community       # Community components
    DiscussionCard.tsx
    ReplyForm.tsx
  /dashboard       # Dashboard components
    ProgressChart.tsx
    StatsCard.tsx
```

## Security Considerations

1. **Authentication**
   - JWT tokens via Supabase Auth
   - Role-based access control (RBAC)
   - Session management

2. **Authorization**
   - Middleware for protected routes
   - Row-level security (RLS) in Supabase
   - API route protection

3. **Data Protection**
   - Input validation and sanitization
   - SQL injection prevention (parameterized queries)
   - XSS prevention
   - CSRF protection

4. **Video Protection**
   - Signed URLs for video access
   - Token-based authentication
   - Domain restrictions

5. **Rate Limiting**
   - API rate limiting
   - Video streaming limits
   - Upload size limits

## Performance Optimization

1. **Frontend**
   - Next.js Image optimization
   - Code splitting
   - Lazy loading
   - Server-side rendering (SSR)
   - Static site generation (SSG) where possible

2. **Backend**
   - Database indexing
   - Query optimization
   - Caching (Redis if needed)
   - CDN for static assets

3. **Video**
   - Adaptive bitrate streaming
   - Video compression
   - CDN delivery
   - Progressive loading

## Deployment Strategy

1. **Development**
   - Local development with Supabase local instance
   - Hot reloading

2. **Staging**
   - Preview deployments on Vercel
   - Test database

3. **Production**
   - Vercel deployment
   - Production Supabase instance
   - Monitoring and error tracking (Sentry)

## Monitoring & Analytics

- **Error Tracking**: Sentry (free tier)
- **Analytics**: Vercel Analytics (free) or Google Analytics
- **Performance**: Vercel Speed Insights
- **Custom Metrics**: Database queries, API response times



