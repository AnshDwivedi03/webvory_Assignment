import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useTasks(initialFilters = {}) {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value);
        }
      });

      const response = await api.get(`/tasks?${params.toString()}`);
      setTasks(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Failed to fetch tasks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 })); // Reset to page 1 on filter change
  };

  const changePage = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  return {
    tasks,
    pagination,
    loading,
    error,
    filters,
    updateFilters,
    changePage,
    refetch: fetchTasks
  };
}
