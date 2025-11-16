# Urban Data & GIS Academy Platform

A complete learning management system with portfolio showcase, built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

### Public Features
- **Landing Page**: Showcases academy and featured courses/portfolio
- **Portfolio Display**: Public portfolio of GitHub projects, LinkedIn posts, articles, and projects

### Authentication & Roles
- **Three User Roles**:
  - **Student**: Access courses, submit assignments, view grades
  - **Instructor**: All student features + create/grade assignments
  - **Admin**: Full system access + user management + portfolio management

### Student Features
- **Dashboard**: View enrolled courses, upcoming lessons, pending assignments
- **Course Browsing**: Browse and enroll in public courses
- **Course Access**: View lessons, materials, and assignments
- **Assignment Submission**: Submit work with links/files and self-assessment
- **Grade Tracking**: View grades and feedback from instructors
- **Profile Management**: Update bio, avatar, view statistics

### Instructor/Admin Features
- **Admin Dashboard**: System statistics and recent activity
- **Course Management**: Create and manage courses, modules, lessons
- **Assignment Creation**: Create assignments with custom rubrics
- **Grading System**: Grade student submissions with feedback
- **Portfolio Management**: Manage public portfolio items
- **User Management**: View all users and manage roles

### Notification System
- Real-time notifications for:
  - New assignments
  - Upcoming due dates
  - Graded submissions
  - Class reminders
- Bell icon with unread count
- Dropdown notification center

## Database Schema

The platform uses 12 tables:
- `profiles` - User information and roles
- `courses` - Course definitions
- `course_modules` - Course organization
- `lessons` - Class sessions with Zoom links
- `materials` - Learning resources
- `enrollments` - Student-course relationships
- `assignments` - Homework/projects
- `submissions` - Student work
- `grades` - Instructor evaluations
- `notifications` - User notifications
- `activity_logs` - System activity tracking
- `portfolio_items` - Public portfolio content

## Project Structure

```
src/
├── services/          # Data access layer
│   ├── courseService.ts
│   ├── lessonService.ts
│   ├── assignmentService.ts
│   ├── submissionService.ts
│   ├── gradeService.ts
│   ├── notificationService.ts
│   ├── portfolioService.ts
│   ├── activityService.ts
│   └── userService.ts
├── pages/             # Main application pages
│   ├── LandingPage.tsx
│   ├── CourseListPage.tsx
│   ├── CourseDetailPage.tsx
│   ├── AssignmentDetailPage.tsx
│   └── ProfilePage.tsx
├── components/        # Reusable components
│   ├── layout/
│   │   └── Navbar.tsx
│   ├── Auth/
│   │   └── LoginPage.tsx
│   ├── Student/
│   │   └── StudentDashboard.tsx
│   └── Admin/
│       ├── AdminDashboard.tsx
│       └── PortfolioManager.tsx
├── contexts/          # React contexts
│   └── AuthContext.tsx
└── lib/              # Utilities
    ├── supabase.ts
    └── database.types.ts
```

## Routes

### Public Routes
- `/` - Landing page
- `/login` - Login/Register page
- `/portfolio` - Public portfolio (planned)

### Authenticated Routes
- `/dashboard` - User dashboard (role-based)
- `/courses` - Course list
- `/courses/:id` - Course detail
- `/courses/:id/lessons/:id` - Lesson detail
- `/assignments/:id` - Assignment detail & submission
- `/profile` - User profile

### Admin Routes
- `/admin` - Admin dashboard
- `/admin/portfolio` - Portfolio management

## Key Workflows

### Student Workflow
1. Register as student (default role)
2. Browse and enroll in courses
3. View lessons and access materials
4. Submit assignments
5. Receive grades and feedback
6. Track progress in dashboard

### Instructor/Admin Workflow
1. Create courses and modules
2. Add lessons with Zoom links
3. Upload materials
4. Create assignments with rubrics
5. Review student submissions
6. Grade with feedback
7. Monitor activity and statistics

## Services Layer

Each service module provides a clean API for database operations:

### courseService
- `getPublicCourses()` - List public courses
- `getMyCourses(userId)` - User's enrolled courses
- `enrollInCourse(userId, courseId)` - Enroll in course
- `getCourseById(courseId)` - Course details
- `getCourseLessons(courseId)` - Course lessons

### assignmentService
- `getAssignmentsForCourse(courseId)` - Course assignments
- `getUpcomingAssignments(userId)` - User's upcoming assignments
- `createAssignment(data)` - Create new assignment

### submissionService
- `getMySubmissionForAssignment(userId, assignmentId)` - User's submission
- `createSubmission(data)` - Submit assignment
- `getSubmissionsForAssignment(assignmentId)` - All submissions

### gradeService
- `gradeSubmission(data)` - Grade a submission
- `calculateAverageGrade(userId)` - User's average

### notificationService
- `getNotificationsForUser(userId)` - User notifications
- `getUnreadCount(userId)` - Unread count
- `markNotificationAsRead(id)` - Mark as read
- `notifyNewAssignment(...)` - Create assignment notifications

## Getting Started

1. **Setup Database**:
   - All tables are already created via migrations
   - Row Level Security (RLS) is enabled on all tables

2. **Create Admin User**:
   ```sql
   -- After registering, promote to admin:
   UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
   ```

3. **Add Portfolio Items** (as admin):
   - Navigate to `/admin/portfolio`
   - Add GitHub repos, articles, projects

4. **Create Courses**:
   - Create course via admin dashboard
   - Add modules and lessons
   - Set course as public for student enrollment

5. **Create Assignments**:
   - Add assignments to courses
   - Define rubric criteria (optional)
   - Set due dates

6. **Student Testing**:
   - Register new student account
   - Enroll in courses
   - Submit assignments
   - View grades

## Security Features

- Row Level Security (RLS) on all tables
- Role-based access control
- Students can only access their own data
- Instructors can manage courses they created
- Admin has full system access
- Activity logging for audit trail

## Notifications

Notifications are automatically created for:
- New assignments (all enrolled students)
- Upcoming due dates (students without submissions)
- Graded submissions (student receives notification)

## Future Enhancements

- Real-time chat/discussions
- Video content hosting
- Certificate generation
- Payment integration
- Email notifications (currently in-app only)
- Advanced analytics dashboard
- Bulk operations
- File upload to storage
- Mobile responsive improvements
