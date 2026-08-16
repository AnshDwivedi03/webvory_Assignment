import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { PriorityBadge, ErrorState, LoadingSpinner } from '../components/ui';
import toast from 'react-hot-toast';

const KanbanPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState({
    pending: [],
    in_progress: [],
    completed: [],
    blocked: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetching all tasks without pagination for the board
      // In a real app, you might want to paginate columns individually or use infinite scroll
      const res = await api.get('/tasks?limit=100');
      const allTasks = res.data.data;
      
      const grouped = {
        pending: allTasks.filter(t => t.status === 'pending'),
        in_progress: allTasks.filter(t => t.status === 'in_progress'),
        completed: allTasks.filter(t => t.status === 'completed'),
        blocked: allTasks.filter(t => t.status === 'blocked'),
      };
      setTasks(grouped);
    } catch (err) {
      setError('Failed to load tasks for Kanban board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllTasks();
  }, []);

  const handleDragStart = (e, taskId, sourceColumn) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.setData('sourceColumn', sourceColumn);
    // Slight delay to allow the drag image to be generated before making the element look dragging
    setTimeout(() => {
      e.target.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50');
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
    const column = e.currentTarget;
    column.classList.add('bg-surface-hover');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('bg-surface-hover');
  };

  const handleDrop = async (e, targetColumn) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-surface-hover');
    
    const taskId = e.dataTransfer.getData('taskId');
    const sourceColumn = e.dataTransfer.getData('sourceColumn');

    if (!taskId || sourceColumn === targetColumn) return;

    // Optimistic UI update
    const taskToMove = tasks[sourceColumn].find(t => t.id === taskId);
    if (!taskToMove) return;

    setTasks(prev => {
      const updatedTask = { ...taskToMove, status: targetColumn };
      return {
        ...prev,
        [sourceColumn]: prev[sourceColumn].filter(t => t.id !== taskId),
        [targetColumn]: [updatedTask, ...prev[targetColumn]]
      };
    });

    // API update
    try {
      await api.put(`/tasks/${taskId}`, { status: targetColumn });
      toast.success('Task status updated');
    } catch (err) {
      // Revert optimistic update on failure
      fetchAllTasks();
    }
  };

  const columns = [
    { id: 'pending', title: 'Pending', color: 'border-t-yellow-400' },
    { id: 'in_progress', title: 'In Progress', color: 'border-t-blue-400' },
    { id: 'blocked', title: 'Blocked', color: 'border-t-red-400' },
    { id: 'completed', title: 'Completed', color: 'border-t-green-400' }
  ];

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorState message={error} onRetry={fetchAllTasks} />;

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8rem)]">
      <div>
        <h1 className="text-2xl font-bold text-text-main">Kanban Board</h1>
        <p className="text-text-muted mt-1">Drag and drop tasks to update their status.</p>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex h-full gap-6 min-w-max pb-4">
          {columns.map(col => (
            <div 
              key={col.id} 
              className={`w-80 flex flex-col bg-surface/50 border border-border rounded-xl shadow-sm overflow-hidden border-t-4 ${col.color}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <div className="p-4 border-b border-border bg-surface flex justify-between items-center">
                <h3 className="font-semibold text-text-main">{col.title}</h3>
                <span className="bg-surface-hover text-text-muted text-xs font-medium px-2 py-1 rounded-full">
                  {tasks[col.id].length}
                </span>
              </div>
              
              <div className="flex-1 p-3 overflow-y-auto space-y-3 custom-scrollbar transition-colors">
                {tasks[col.id].map(task => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id, col.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="bg-surface border border-border p-4 rounded-lg shadow-sm hover:shadow border-l-2 border-l-primary-500 cursor-grab active:cursor-grabbing transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <PriorityBadge priority={task.priority} />
                      <span className="text-xs text-text-muted group-hover:text-primary-600">
                        {task.due_date ? new Date(task.due_date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : ''}
                      </span>
                    </div>
                    <h4 className="font-medium text-text-main text-sm mb-3 leading-snug">{task.title}</h4>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        {task.assignee?.avatar_url ? (
                          <img src={task.assignee.avatar_url} alt="" className="w-5 h-5 rounded-full" title={task.assignee.name} />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-[10px] text-primary-700 font-medium" title={task.assignee?.name || 'Unassigned'}>
                            {task.assignee?.name?.charAt(0) || '?'}
                          </div>
                        )}
                      </div>
                      
                      {task.comments?.length > 0 && (
                        <div className="text-xs text-text-muted flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                          {task.comments.length}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {tasks[col.id].length === 0 && (
                  <div className="h-24 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-sm text-text-muted">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KanbanPage;
