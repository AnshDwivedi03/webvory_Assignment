import React, { useState, useEffect } from 'react';
import { ExternalLink, Mail, Phone, Globe, Building2, MapPin } from 'lucide-react';
import api from '../services/api';
import { Button, LoadingSpinner, ErrorState } from '../components/ui';

const ExternalDirectoryPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCached, setIsCached] = useState(false);

  const fetchExternalUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/external/users');
      setUsers(res.data.data.users);
      setIsCached(res.data.data.cached);
    } catch (err) {
      setError('Failed to fetch data from the external API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExternalUsers();
  }, []);

  if (loading && users.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  if (error && users.length === 0) {
    return <ErrorState message={error} onRetry={fetchExternalUsers} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            External Directory
            <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800/50 font-medium">
              3rd Party Integration
            </span>
          </h1>
          <p className="text-text-muted mt-1 max-w-2xl">
            This data is fetched from the public <a href="https://jsonplaceholder.typicode.com/" target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">JSONPlaceholder API</a>. 
            The backend implements caching (5min TTL) and rate limiting to demonstrate proper API integration patterns.
          </p>
        </div>
        <Button onClick={fetchExternalUsers} variant="secondary" isLoading={loading}>
          Refresh Data
        </Button>
      </div>

      {isCached && (
        <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/50 text-yellow-800 dark:text-yellow-500 px-4 py-3 rounded-lg text-sm flex items-center justify-between">
          <p>Showing cached results. Cache will invalidate after 5 minutes.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-surface border border-border rounded-xl shadow-sm hover:shadow transition-shadow overflow-hidden flex flex-col">
            <div className="p-5 border-b border-border bg-surface-hover/50">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg text-text-main">{user.name}</h3>
                  <p className="text-sm text-text-muted">@{user.username}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg border border-primary-200">
                  {user.name.charAt(0)}
                </div>
              </div>
            </div>
            
            <div className="p-5 flex-1 space-y-4">
              <div className="flex items-center gap-3 text-sm text-text-main">
                <Mail className="w-4 h-4 text-text-muted" />
                <a href={`mailto:${user.email}`} className="hover:text-primary-600 truncate">{user.email}</a>
              </div>
              
              <div className="flex items-center gap-3 text-sm text-text-main">
                <Phone className="w-4 h-4 text-text-muted" />
                <span>{user.phone.split(' ')[0]}</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm text-text-main">
                <Globe className="w-4 h-4 text-text-muted" />
                <a href={`http://${user.website}`} target="_blank" rel="noreferrer" className="hover:text-primary-600 truncate flex items-center gap-1">
                  {user.website} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="px-5 py-4 bg-surface-hover border-t border-border grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="flex items-center gap-1.5 text-text-muted font-medium mb-1"><Building2 className="w-3.5 h-3.5" /> Company</span>
                <span className="text-text-main truncate block" title={user.company}>{user.company}</span>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-text-muted font-medium mb-1"><MapPin className="w-3.5 h-3.5" /> City</span>
                <span className="text-text-main truncate block">{user.city}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExternalDirectoryPage;
