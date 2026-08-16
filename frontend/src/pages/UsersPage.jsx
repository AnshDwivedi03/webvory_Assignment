import React, { useState, useEffect } from 'react';
import { Mail, Shield, UserPlus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Button, 
  Input, 
  Select, 
  Table, 
  LoadingSpinner, 
  ErrorState,
  Modal
} from '../components/ui';
import toast from 'react-hot-toast';

const UsersPage = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member'
  });

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.post('/users', newUser);
      toast.success('User created successfully');
      setIsModalOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'member' });
      fetchUsers();
    } catch (err) {
      // Handled by global interceptor
    } finally {
      setIsCreating(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'User',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          {row.avatar_url ? (
            <img src={row.avatar_url} alt="" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
              {row.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-medium text-text-main">{row.name}</p>
          </div>
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      render: (val) => (
        <div className="flex items-center gap-2 text-text-muted">
          <Mail className="w-4 h-4" />
          {val}
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      render: (val) => {
        const styles = {
          admin: 'bg-purple-100 text-purple-800 border-purple-200',
          manager: 'bg-blue-100 text-blue-800 border-blue-200',
          member: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[val] || styles.member} capitalize`}>
            {val === 'admin' && <Shield className="w-3 h-3" />}
            {val}
          </span>
        );
      }
    },
    {
      key: 'created_at',
      label: 'Joined Date',
      render: (_, row) => new Date(row.createdAt || row.created_at).toLocaleDateString()
    }
  ];

  if (error && users.length === 0) {
    return <ErrorState message={error} onRetry={fetchUsers} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Team Members</h1>
          <p className="text-text-muted mt-1">View and manage users in your workspace.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsModalOpen(true)} leftIcon={<UserPlus className="w-4 h-4" />}>
            Add User
          </Button>
        )}
      </div>

      <div className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden">
        <Table 
          columns={columns}
          data={users}
          isLoading={loading}
          emptyMessage="No users found."
        />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Add New Team Member"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <Input 
            label="Full Name" 
            required 
            value={newUser.name}
            onChange={(e) => setNewUser({...newUser, name: e.target.value})}
            placeholder="John Doe"
          />
          <Input 
            label="Email Address" 
            type="email"
            required 
            value={newUser.email}
            onChange={(e) => setNewUser({...newUser, email: e.target.value})}
            placeholder="john@example.com"
          />
          <Input 
            label="Temporary Password" 
            type="password"
            required 
            value={newUser.password}
            onChange={(e) => setNewUser({...newUser, password: e.target.value})}
            placeholder="••••••••"
          />
          <Select 
            label="Role"
            required
            value={newUser.role}
            onChange={(e) => setNewUser({...newUser, role: e.target.value})}
            options={[
              { value: 'member', label: 'Member' },
              { value: 'manager', label: 'Manager' },
              { value: 'admin', label: 'Admin' }
            ]}
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating}>Create User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
