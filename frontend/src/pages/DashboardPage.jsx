import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ListTodo, 
  ArrowRight,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { StatusBadge, PriorityBadge, ErrorState, Button } from '../components/ui';

const StatCard = ({ title, value, icon: Icon, colorClass, loading }) => (
  <div className="bg-surface border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-text-muted">{title}</h3>
      <div className={`p-2 rounded-lg ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    <div className="flex items-baseline">
      {loading ? (
        <Loader2 className="h-8 w-8 animate-spin text-text-muted opacity-50" />
      ) : (
        <span className="text-3xl font-bold text-text-main">{value || 0}</span>
      )}
    </div>
  </div>
);

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch stats and recent tasks in parallel
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/tasks?limit=5&sort_by=created_at&sort_order=desc')
      ]);
      
      setStats(statsRes.data.data);
      setRecentTasks(tasksRes.data.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (error) {
    return <ErrorState message={error} onRetry={fetchDashboardData} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-main">Dashboard Overview</h1>
        <p className="text-text-muted mt-1">Welcome back! Here's a summary of your team's tasks.</p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard 
          title="Total Tasks" 
          value={stats?.total} 
          icon={ListTodo} 
          colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
          loading={loading}
        />
        <StatCard 
          title="Pending" 
          value={stats?.pending} 
          icon={Clock} 
          colorClass="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
          loading={loading}
        />
        <StatCard 
          title="In Progress" 
          value={stats?.in_progress} 
          icon={ArrowRight} 
          colorClass="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
          loading={loading}
        />
        <StatCard 
          title="Completed" 
          value={stats?.completed} 
          icon={CheckCircle2} 
          colorClass="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
          loading={loading}
        />
        <StatCard 
          title="Overdue" 
          value={stats?.overdue} 
          icon={AlertCircle} 
          colorClass="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
          loading={loading}
        />
        <StatCard 
          title="Assigned to Me" 
          value={stats?.my_tasks} 
          icon={ListTodo} 
          colorClass="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
          loading={loading}
        />
      </div>

      {/* Recent Tasks Section */}
      <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-semibold text-text-main">Recently Added Tasks</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/tasks" className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center">
              View All <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-hover text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Task</th>
                <th className="px-6 py-3 font-medium">Assignee</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Priority</th>
                <th className="px-6 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><div className="h-4 bg-border/50 rounded animate-pulse w-3/4"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-border/50 rounded animate-pulse w-24"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-border/50 rounded animate-pulse w-20"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-border/50 rounded animate-pulse w-16"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-border/50 rounded animate-pulse w-10 ml-auto"></div></td>
                  </tr>
                ))
              ) : recentTasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-text-muted">No recent tasks found.</td>
                </tr>
              ) : (
                recentTasks.map(task => (
                  <tr key={task.id} className="hover:bg-surface-hover transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-text-main truncate max-w-[300px]">{task.title}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {task.assignee?.avatar_url ? (
                          <img src={task.assignee.avatar_url} alt="" className="w-6 h-6 rounded-full" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs text-primary-700">
                            {task.assignee?.name?.charAt(0) || '?'}
                          </div>
                        )}
                        <span className="truncate max-w-[120px]">{task.assignee?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/tasks/${task.id}`} className="text-primary-600 hover:underline font-medium text-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
