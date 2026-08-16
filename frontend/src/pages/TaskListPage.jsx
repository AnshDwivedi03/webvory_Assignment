import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FilterX } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useDebounce } from '../hooks/useDebounce';
import api from '../services/api';
import { 
  Button, 
  Input, 
  Select, 
  Table, 
  Pagination, 
  StatusBadge, 
  PriorityBadge, 
  ErrorState,
  Modal
} from '../components/ui';
import toast from 'react-hot-toast';

const TaskListPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const [users, setUsers] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    assigned_to: ''
  });

  const {
    tasks,
    pagination,
    loading,
    error,
    filters,
    updateFilters,
    changePage,
    refetch
  } = useTasks({ page: 1, limit: 10, sort_by: 'created_at', sort_order: 'desc' });

  useEffect(() => {
    updateFilters({ search: debouncedSearchTerm });
  }, [debouncedSearchTerm]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data.data);
      } catch (err) {
        console.error('Failed to load users for filter dropdown');
      }
    };
    fetchUsers();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    updateFilters({ [name]: value });
  };

  const handleSort = (key) => {
    if (filters.sort_by === key) {
      updateFilters({ sort_order: filters.sort_order === 'asc' ? 'desc' : 'asc' });
    } else {
      updateFilters({ sort_by: key, sort_order: 'desc' });
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    updateFilters({
      status: '',
      priority: '',
      assignee: '',
      search: '',
      page: 1
    });
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const payload = { ...newTask };
      if (!payload.assigned_to) delete payload.assigned_to;
      
      await api.post('/tasks', payload);
      toast.success('Task created successfully');
      setIsCreateModalOpen(false);
      setNewTask({ title: '', description: '', status: 'pending', priority: 'medium', assigned_to: '' });
      refetch();
    } catch (err) {
      // Error handled by global interceptor
    } finally {
      setIsCreating(false);
    }
  };

  const columns = [
    { 
      key: 'title', 
      label: 'Task Name', 
      sortable: true,
      render: (val, row) => (
        <div className="flex flex-col">
          <span className="font-medium text-text-main max-w-xs truncate">{val}</span>
          <span className="text-xs text-text-muted mt-0.5 truncate max-w-xs">{row.description}</span>
        </div>
      )
    },
    {
      key: 'assigned_to',
      label: 'Assignee',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          {row.assignee?.avatar_url ? (
            <img src={row.assignee.avatar_url} alt="" className="w-6 h-6 rounded-full" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs text-primary-700">
              {row.assignee?.name?.charAt(0) || '?'}
            </div>
          )}
          <span>{row.assignee?.name || 'Unassigned'}</span>
        </div>
      )
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (val) => <PriorityBadge priority={val} />
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => <StatusBadge status={val} />
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      render: (val) => val ? new Date(val).toLocaleDateString() : <span className="text-text-muted">-</span>
    },
    {
      key: 'created_at',
      label: 'Created',
      sortable: true,
      render: (_, row) => new Date(row.createdAt || row.created_at).toLocaleDateString()
    }
  ];

  if (error && tasks.length === 0) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Tasks</h1>
          <p className="text-text-muted mt-1">Manage and track your team's tasks.</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
          New Task
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-end sm:items-center flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input 
            placeholder="Search tasks..." 
            icon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            containerClassName="w-full"
          />
        </div>
        
        <Select 
          name="status"
          value={filters.status || ''}
          onChange={handleFilterChange}
          containerClassName="w-full sm:w-36"
          placeholder="All Statuses"
          options={[
            { value: 'pending', label: 'Pending' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
            { value: 'blocked', label: 'Blocked' }
          ]}
        />

        <Select 
          name="priority"
          value={filters.priority || ''}
          onChange={handleFilterChange}
          containerClassName="w-full sm:w-36"
          placeholder="All Priorities"
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' }
          ]}
        />

        <Select 
          name="assignee"
          value={filters.assignee || ''}
          onChange={handleFilterChange}
          containerClassName="w-full sm:w-48"
          placeholder="All Assignees"
          options={users.map(u => ({ value: u.id, label: u.name }))}
        />

        <Button 
          variant="ghost" 
          onClick={clearFilters}
          className="w-full sm:w-auto"
          leftIcon={<FilterX className="w-4 h-4" />}
        >
          Clear
        </Button>
      </div>

      {/* Table */}
      <div className="flex-1 flex flex-col min-h-0 bg-surface rounded-xl border border-border shadow-sm overflow-hidden p-4">
        <div className="flex-1 overflow-auto">
          <Table 
            columns={columns}
            data={tasks}
            isLoading={loading}
            onSort={handleSort}
            sortBy={filters.sort_by}
            sortOrder={filters.sort_order}
            onRowClick={(row) => navigate(`/tasks/${row.id}`)}
            emptyMessage={filters.search ? "No tasks match your search criteria." : "No tasks found. Create one!"}
          />
        </div>
        
        {pagination && (
          <div className="mt-4 pt-4 border-t border-border">
            <Pagination 
              currentPage={pagination.page}
              totalPages={pagination.total_pages}
              onPageChange={changePage}
              hasNext={pagination.has_next}
              hasPrev={pagination.has_prev}
            />
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input 
            label="Task Title" 
            required 
            value={newTask.title}
            onChange={(e) => setNewTask({...newTask, title: e.target.value})}
            placeholder="e.g., Update landing page copy"
          />
          
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Description</label>
            <textarea 
              className="w-full rounded-md border border-border focus:ring-primary-500 focus:border-primary-500 bg-surface text-text-main placeholder-text-muted px-3 py-2 text-sm shadow-sm transition-colors min-h-[100px]"
              placeholder="Describe the task details..."
              value={newTask.description}
              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select 
              label="Status"
              value={newTask.status}
              onChange={(e) => setNewTask({...newTask, status: e.target.value})}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
                { value: 'blocked', label: 'Blocked' }
              ]}
              placeholder=""
            />
            
            <Select 
              label="Priority"
              value={newTask.priority}
              onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' }
              ]}
              placeholder=""
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select 
              label="Assignee"
              value={newTask.assigned_to}
              onChange={(e) => setNewTask({...newTask, assigned_to: e.target.value})}
              options={users.map(u => ({ value: u.id, label: u.name }))}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
            <Button variant="ghost" type="button" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating}>Create Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TaskListPage;
