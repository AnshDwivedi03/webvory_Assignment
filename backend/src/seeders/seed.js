const bcrypt = require('bcryptjs');
const { sequelize, ensureDatabaseExists } = require('../config/database');
const { User, Task, Comment, ActivityLog } = require('../models');

async function seed() {
  try {
    console.log('🌱 Starting database seed...\n');

    // Ensure database exists
    await ensureDatabaseExists();

    // Sync all models (force: true drops existing tables)
    await sequelize.sync({ force: true });
    console.log('✅ Tables created\n');

    // ─── Create Users ────────────────────────────────────
    const hashedPassword = await bcrypt.hash('password123', 12);

    const users = await User.bulkCreate([
      {
        name: 'Admin User',
        email: 'admin@taskdash.com',
        password: hashedPassword,
        role: 'admin',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah@taskdash.com',
        password: hashedPassword,
        role: 'manager',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
      },
      {
        name: 'James Wilson',
        email: 'james@taskdash.com',
        password: hashedPassword,
        role: 'member',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james',
      },
      {
        name: 'Emily Chen',
        email: 'emily@taskdash.com',
        password: hashedPassword,
        role: 'member',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily',
      },
      {
        name: 'Michael Brown',
        email: 'michael@taskdash.com',
        password: hashedPassword,
        role: 'member',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael',
      },
    ]);

    console.log(`✅ Created ${users.length} users`);

    // ─── Create Tasks ────────────────────────────────────
    const today = new Date();
    const daysAgo = (n) => {
      const d = new Date(today);
      d.setDate(d.getDate() - n);
      return d.toISOString().split('T')[0];
    };
    const daysFromNow = (n) => {
      const d = new Date(today);
      d.setDate(d.getDate() + n);
      return d.toISOString().split('T')[0];
    };

    const tasks = await Task.bulkCreate([
      {
        title: 'Set up project repository',
        description: 'Initialize the Git repository, set up CI/CD pipeline, and configure branch protection rules for the main branch.',
        status: 'completed',
        priority: 'high',
        assigned_to: users[0].id,
        created_by: users[0].id,
        due_date: daysAgo(5),
      },
      {
        title: 'Design database schema',
        description: 'Create the entity-relationship diagram and define all table structures, indexes, and relationships for the task management system.',
        status: 'completed',
        priority: 'high',
        assigned_to: users[1].id,
        created_by: users[0].id,
        due_date: daysAgo(3),
      },
      {
        title: 'Implement user authentication',
        description: 'Build JWT-based authentication with login, registration, and token refresh endpoints. Include password hashing with bcrypt.',
        status: 'in_progress',
        priority: 'urgent',
        assigned_to: users[2].id,
        created_by: users[1].id,
        due_date: daysFromNow(2),
      },
      {
        title: 'Create REST API endpoints',
        description: 'Develop all CRUD endpoints for tasks, users, and comments. Include proper validation, error handling, and pagination support.',
        status: 'in_progress',
        priority: 'high',
        assigned_to: users[2].id,
        created_by: users[1].id,
        due_date: daysFromNow(5),
      },
      {
        title: 'Build dashboard UI',
        description: 'Create the main dashboard page with stat cards showing total, pending, in-progress, completed, and overdue task counts.',
        status: 'pending',
        priority: 'high',
        assigned_to: users[3].id,
        created_by: users[1].id,
        due_date: daysFromNow(7),
      },
      {
        title: 'Implement task list with filters',
        description: 'Build the task management page with search, status filter, priority filter, assignee filter, sorting, and server-side pagination.',
        status: 'pending',
        priority: 'medium',
        assigned_to: users[3].id,
        created_by: users[1].id,
        due_date: daysFromNow(10),
      },
      {
        title: 'Create reusable component library',
        description: 'Build reusable UI components: Button, Modal, Input, Select, Table, Pagination, StatusBadge, PriorityBadge, and TaskCard.',
        status: 'in_progress',
        priority: 'medium',
        assigned_to: users[3].id,
        created_by: users[0].id,
        due_date: daysFromNow(4),
      },
      {
        title: 'Set up Tailwind CSS theming',
        description: 'Configure Tailwind CSS 4 with custom color palette, dark mode support, typography, and design tokens.',
        status: 'completed',
        priority: 'medium',
        assigned_to: users[3].id,
        created_by: users[1].id,
        due_date: daysAgo(1),
      },
      {
        title: 'Integrate external API',
        description: 'Fetch user data from JSONPlaceholder API and display it in an External Directory page. Handle errors, timeouts, and rate limits.',
        status: 'pending',
        priority: 'low',
        assigned_to: users[4].id,
        created_by: users[1].id,
        due_date: daysFromNow(12),
      },
      {
        title: 'Write API documentation',
        description: 'Document all API endpoints using Swagger/OpenAPI. Include request/response examples, authentication details, and error codes.',
        status: 'pending',
        priority: 'low',
        assigned_to: users[4].id,
        created_by: users[0].id,
        due_date: daysFromNow(14),
      },
      {
        title: 'Implement Kanban board view',
        description: 'Create a drag-and-drop Kanban board with columns for Pending, In Progress, Completed, and Blocked statuses.',
        status: 'blocked',
        priority: 'medium',
        assigned_to: users[3].id,
        created_by: users[1].id,
        due_date: daysFromNow(8),
      },
      {
        title: 'Fix login page responsive issues',
        description: 'The login form is not properly centered on mobile devices. Fix the CSS grid layout and test on various screen sizes.',
        status: 'pending',
        priority: 'urgent',
        assigned_to: users[3].id,
        created_by: users[2].id,
        due_date: daysFromNow(1),
      },
      {
        title: 'Add dark mode support',
        description: 'Implement a dark mode toggle that persists user preference in localStorage. Ensure all components adapt to the selected theme.',
        status: 'in_progress',
        priority: 'medium',
        assigned_to: users[4].id,
        created_by: users[1].id,
        due_date: daysFromNow(6),
      },
      {
        title: 'Optimize database queries',
        description: 'Review and optimize slow SQL queries. Add appropriate indexes and implement query result caching where applicable.',
        status: 'pending',
        priority: 'high',
        assigned_to: users[2].id,
        created_by: users[0].id,
        due_date: daysFromNow(9),
      },
      {
        title: 'Security audit and penetration testing',
        description: 'Conduct a security review of all API endpoints. Check for SQL injection, XSS, CSRF, and ensure proper input sanitization.',
        status: 'blocked',
        priority: 'urgent',
        assigned_to: users[0].id,
        created_by: users[0].id,
        due_date: daysAgo(2),
      },
      {
        title: 'Create user management page',
        description: 'Build the users page showing all team members with their roles. Allow admins to create and manage user accounts.',
        status: 'pending',
        priority: 'medium',
        assigned_to: users[3].id,
        created_by: users[1].id,
        due_date: daysFromNow(11),
      },
      {
        title: 'Set up error monitoring',
        description: 'Integrate error monitoring and logging service. Set up alerts for critical errors and performance degradation.',
        status: 'pending',
        priority: 'low',
        assigned_to: users[4].id,
        created_by: users[0].id,
        due_date: daysFromNow(15),
      },
      {
        title: 'Write unit tests for services',
        description: 'Create comprehensive unit tests for all backend service modules. Aim for at least 80% code coverage.',
        status: 'pending',
        priority: 'medium',
        assigned_to: users[2].id,
        created_by: users[0].id,
        due_date: daysFromNow(13),
      },
    ]);

    console.log(`✅ Created ${tasks.length} tasks`);

    // ─── Create Comments ─────────────────────────────────
    const comments = await Comment.bulkCreate([
      {
        task_id: tasks[0].id,
        user_id: users[0].id,
        comment: 'Repository is set up with the main and develop branches. CI/CD pipeline is configured with GitHub Actions.',
      },
      {
        task_id: tasks[0].id,
        user_id: users[1].id,
        comment: 'Great work! Branch protection rules are now active. Let\'s make sure everyone follows the PR process.',
      },
      {
        task_id: tasks[2].id,
        user_id: users[2].id,
        comment: 'JWT implementation is almost done. Working on the token refresh mechanism now.',
      },
      {
        task_id: tasks[2].id,
        user_id: users[1].id,
        comment: 'Make sure to use httpOnly cookies for the refresh token to prevent XSS attacks.',
      },
      {
        task_id: tasks[3].id,
        user_id: users[2].id,
        comment: 'Completed GET and POST endpoints for tasks. Working on filtering and pagination next.',
      },
      {
        task_id: tasks[4].id,
        user_id: users[3].id,
        comment: 'I\'ve started with the wireframes. Should I use card-based layout or a more compact list view for the stats?',
      },
      {
        task_id: tasks[4].id,
        user_id: users[1].id,
        comment: 'Let\'s go with cards - they look more modern and are easier to scan. Add some micro-animations for the counters.',
      },
      {
        task_id: tasks[10].id,
        user_id: users[3].id,
        comment: 'Blocked because we need the drag-and-drop library decision first. Considering react-beautiful-dnd vs HTML5 drag API.',
      },
      {
        task_id: tasks[10].id,
        user_id: users[1].id,
        comment: 'Let\'s use the native HTML5 drag API to avoid adding another dependency. Keep it lightweight.',
      },
      {
        task_id: tasks[14].id,
        user_id: users[0].id,
        comment: 'This is overdue and critical. We need to prioritize this before the next release.',
      },
    ]);

    console.log(`✅ Created ${comments.length} comments`);

    // ─── Create Activity Logs ────────────────────────────
    const activityLogs = await ActivityLog.bulkCreate([
      {
        task_id: tasks[0].id,
        user_id: users[0].id,
        action: 'task_created',
        new_value: 'Set up project repository',
      },
      {
        task_id: tasks[0].id,
        user_id: users[0].id,
        action: 'status_changed',
        old_value: 'pending',
        new_value: 'in_progress',
      },
      {
        task_id: tasks[0].id,
        user_id: users[0].id,
        action: 'status_changed',
        old_value: 'in_progress',
        new_value: 'completed',
      },
      {
        task_id: tasks[2].id,
        user_id: users[1].id,
        action: 'task_created',
        new_value: 'Implement user authentication',
      },
      {
        task_id: tasks[2].id,
        user_id: users[2].id,
        action: 'status_changed',
        old_value: 'pending',
        new_value: 'in_progress',
      },
      {
        task_id: tasks[2].id,
        user_id: users[1].id,
        action: 'priority_changed',
        old_value: 'high',
        new_value: 'urgent',
      },
      {
        task_id: tasks[7].id,
        user_id: users[1].id,
        action: 'task_created',
        new_value: 'Set up Tailwind CSS theming',
      },
      {
        task_id: tasks[7].id,
        user_id: users[3].id,
        action: 'status_changed',
        old_value: 'pending',
        new_value: 'completed',
      },
      {
        task_id: tasks[14].id,
        user_id: users[0].id,
        action: 'task_created',
        new_value: 'Security audit and penetration testing',
      },
      {
        task_id: tasks[14].id,
        user_id: users[0].id,
        action: 'status_changed',
        old_value: 'pending',
        new_value: 'blocked',
      },
    ]);

    console.log(`✅ Created ${activityLogs.length} activity logs`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   Email: admin@taskdash.com');
    console.log('   Password: password123');
    console.log('\n   (All users share the same password: password123)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
