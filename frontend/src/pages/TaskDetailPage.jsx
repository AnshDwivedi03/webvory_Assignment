import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MessageSquare, Activity, Send, Calendar, Edit3, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Button, 
  StatusBadge, 
  PriorityBadge, 
  LoadingSpinner, 
  ErrorState,
  Select,
  ConfirmDialog,
  Input
} from '../components/ui';
import toast from 'react-hot-toast';

const TaskDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [users, setUsers] = useState([]);
  
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTask = async () => {
    try {
      const res = await api.get(`/tasks/${id}`);
      setTask(res.data.data);
      setEditForm(res.data.data);
    } catch (err) {
      setError('Task not found or you do not have permission to view it.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
    
    // Load users for the assignee dropdown
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data.data);
      } catch (err) {}
    };
    fetchUsers();
  }, [id]);

  const handleUpdateStatus = async (status) => {
    try {
      const res = await api.put(`/tasks/${id}`, { status });
      setTask(res.data.data);
      toast.success('Status updated');
      fetchTask(); // Refetch to get new activity logs
    } catch (err) {}
  };

  const handleUpdateTask = async () => {
    setIsUpdating(true);
    try {
      const payload = {
        title: editForm.title,
        description: editForm.description,
        priority: editForm.priority,
        assigned_to: editForm.assigned_to || null,
        status: editForm.status
      };
      const res = await api.put(`/tasks/${id}`, payload);
      toast.success('Task updated successfully');
      setIsEditing(false);
      fetchTask(); // Refetch to get updated relations and activity logs
    } catch (err) {
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch (err) {
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setIsCommenting(true);
    try {
      await api.post(`/tasks/${id}/comments`, { comment: newComment });
      setNewComment('');
      toast.success('Comment added');
      fetchTask(); // Refetch to get new comments and activity logs
    } catch (err) {
    } finally {
      setIsCommenting(false);
    }
  };

  const formatActivityText = (log) => {
    switch (log.action) {
      case 'task_created': return `created the task "${log.new_value}"`;
      case 'status_changed': return `changed status from ${log.old_value} to ${log.new_value}`;
      case 'priority_changed': return `changed priority from ${log.old_value} to ${log.new_value}`;
      case 'assigned': return `reassigned the task`;
      case 'title_changed': return `updated the task title`;
      case 'comment_added': return `added a comment`;
      default: return `performed action: ${log.action}`;
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error || !task) return <ErrorState message={error || 'Task not found'} onRetry={fetchTask} />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header & Back Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild className="px-2">
          <Link to="/tasks"><ArrowLeft className="w-5 h-5" /></Link>
        </Button>
        <div className="text-sm text-text-muted flex items-center gap-2">
          <Link to="/tasks" className="hover:text-text-main hover:underline">Tasks</Link>
          <span>/</span>
          <span className="text-text-main truncate max-w-[200px]">{task.title}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Main Content) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Task Info Card */}
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                {isEditing ? (
                  <Input 
                    value={editForm.title} 
                    onChange={e => setEditForm({...editForm, title: e.target.value})} 
                    className="text-xl font-bold mb-2"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-text-main">{task.title}</h1>
                )}
                
                <div className="flex gap-2 shrink-0">
                  {!isEditing && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                        <Edit3 className="w-4 h-4 mr-2" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => setIsDeleteModalOpen(true)}>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Status/Priority controls row */}
              <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-border">
                {isEditing ? (
                  <>
                    <Select 
                      value={editForm.status} 
                      onChange={e => setEditForm({...editForm, status: e.target.value})}
                      options={[
                        { value: 'pending', label: 'Pending' },
                        { value: 'in_progress', label: 'In Progress' },
                        { value: 'completed', label: 'Completed' },
                        { value: 'blocked', label: 'Blocked' }
                      ]}
                      containerClassName="w-40"
                    />
                    <Select 
                      value={editForm.priority} 
                      onChange={e => setEditForm({...editForm, priority: e.target.value})}
                      options={[
                        { value: 'low', label: 'Low' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'high', label: 'High' },
                        { value: 'urgent', label: 'Urgent' }
                      ]}
                      containerClassName="w-40"
                    />
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-text-muted">Status:</span>
                      <Select 
                        value={task.status} 
                        onChange={e => handleUpdateStatus(e.target.value)}
                        options={[
                          { value: 'pending', label: 'Pending' },
                          { value: 'in_progress', label: 'In Progress' },
                          { value: 'completed', label: 'Completed' },
                          { value: 'blocked', label: 'Blocked' }
                        ]}
                        className="h-8 py-1 text-xs border-transparent bg-surface-hover w-36 cursor-pointer"
                      />
                    </div>
                    <div className="w-px h-6 bg-border"></div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-text-muted">Priority:</span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-text-main mb-2">Description</h3>
                {isEditing ? (
                  <textarea 
                    className="w-full rounded-md border border-border focus:ring-primary-500 bg-surface text-text-main p-3 text-sm min-h-[150px]"
                    value={editForm.description || ''}
                    onChange={e => setEditForm({...editForm, description: e.target.value})}
                  />
                ) : (
                  <div className="text-text-muted text-sm whitespace-pre-wrap bg-surface-hover p-4 rounded-lg min-h-[100px]">
                    {task.description || <span className="italic opacity-70">No description provided.</span>}
                  </div>
                )}
              </div>

              {/* Edit Actions */}
              {isEditing && (
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                  <Button onClick={handleUpdateTask} isLoading={isUpdating}>Save Changes</Button>
                </div>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-surface-hover flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-text-muted" />
              <h2 className="font-semibold text-text-main">Discussion ({task.comments?.length || 0})</h2>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Comment Form */}
              <form onSubmit={handleAddComment} className="flex gap-4">
                <div className="shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                  {user?.name?.charAt(0)}
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <textarea 
                    placeholder="Add a comment..."
                    className="w-full rounded-md border border-border focus:ring-primary-500 bg-surface text-text-main p-3 text-sm min-h-[80px]"
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" isLoading={isCommenting} disabled={!newComment.trim()}>
                      Comment
                    </Button>
                  </div>
                </div>
              </form>

              <hr className="border-border" />

              {/* Comment List */}
              <div className="space-y-6">
                {task.comments?.length === 0 ? (
                  <p className="text-center text-text-muted text-sm py-4">No comments yet. Be the first to start the discussion!</p>
                ) : (
                  task.comments?.map(comment => (
                    <div key={comment.id} className="flex gap-4">
                      {comment.user?.avatar_url ? (
                        <img src={comment.user.avatar_url} alt="" className="w-8 h-8 rounded-full shrink-0 mt-1" />
                      ) : (
                        <div className="shrink-0 w-8 h-8 rounded-full bg-surface-hover border border-border flex items-center justify-center text-text-muted font-medium mt-1">
                          {comment.user?.name?.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 bg-surface-hover rounded-lg p-4">
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="font-medium text-text-main text-sm">{comment.user?.name}</span>
                          <span className="text-xs text-text-muted" title={new Date(comment.createdAt || comment.created_at).toLocaleString()}>
                            {formatDistanceToNow(new Date(comment.createdAt || comment.created_at), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-text-main whitespace-pre-wrap">{comment.comment}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Sidebar details & Activity) */}
        <div className="space-y-6">
          
          {/* Details Card */}
          <div className="bg-surface border border-border rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-text-main mb-4 border-b border-border pb-2">Details</h3>
            
            <div className="space-y-4">
              <div>
                <span className="block text-xs text-text-muted mb-1 uppercase font-semibold tracking-wider">Assignee</span>
                {isEditing ? (
                  <Select 
                    value={editForm.assigned_to || ''} 
                    onChange={e => setEditForm({...editForm, assigned_to: e.target.value})}
                    options={users.map(u => ({ value: u.id, label: u.name }))}
                    placeholder="Unassigned"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    {task.assignee ? (
                      <>
                        <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs text-primary-700 font-medium">
                          {task.assignee.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-text-main">{task.assignee.name}</span>
                      </>
                    ) : (
                      <span className="text-sm text-text-muted italic">Unassigned</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <span className="block text-xs text-text-muted mb-1 uppercase font-semibold tracking-wider">Reporter</span>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-hover flex items-center justify-center text-xs text-text-muted font-medium">
                    {task.creator?.name?.charAt(0)}
                  </div>
                  <span className="text-sm text-text-main">{task.creator?.name}</span>
                </div>
              </div>

              <div>
                <span className="block text-xs text-text-muted mb-1 uppercase font-semibold tracking-wider">Dates</span>
                <div className="space-y-2 text-sm text-text-main">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-text-muted" />
                    <span>Created {new Date(task.createdAt || task.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-text-muted" />
                    <span>Due {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'None'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Log Card */}
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-surface-hover flex items-center gap-2">
              <Activity className="w-5 h-5 text-text-muted" />
              <h3 className="font-semibold text-text-main">Activity Log</h3>
            </div>
            
            <div className="p-6">
              <div className="relative pl-4 space-y-6 before:absolute before:inset-y-2 before:left-[11px] before:w-px before:bg-border">
                {task.activities?.map(log => (
                  <div key={log.id} className="relative">
                    <div className="absolute -left-6 w-3 h-3 bg-surface border-2 border-primary-500 rounded-full mt-1.5" />
                    <div className="text-sm">
                      <span className="font-medium text-text-main">{log.user?.name || 'System'}</span>
                      <span className="text-text-muted ml-1">{formatActivityText(log)}</span>
                    </div>
                    <div className="text-xs text-text-muted mt-1">
                      {formatDistanceToNow(new Date(log.createdAt || log.created_at), { addSuffix: true })}
                    </div>
                  </div>
                ))}
                {(!task.activities || task.activities.length === 0) && (
                  <div className="text-sm text-text-muted italic relative -left-4">No activity recorded yet.</div>
                )}
              </div>
            </div>
          </div>
          
        </div>
      </div>

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone and will permanently delete all associated comments and activity logs.`}
        confirmText="Delete"
        isDestructive={true}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default TaskDetailPage;
