import { useEffect, useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminUsersPage({ roleFilter = 'customer', allowCreate = false }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [newStaff, setNewStaff] = useState({ name: '', email: '', phone: '', password: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/users?role=${roleFilter}&search=${encodeURIComponent(search)}&limit=50`
      );
      setUsers(data.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [roleFilter]);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', { ...newStaff, role: roleFilter });
      toast.success(`${roleFilter} account created`);
      setNewStaff({ name: '', email: '', phone: '', password: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleStatus = async (user, field) => {
    const nextVal =
      field === 'isActive'
        ? !user.isActive
        : user.membershipStatus === 'active'
        ? 'suspended'
        : 'active';
    try {
      await api.put(`/users/${user._id}`, { [field]: nextVal });
      toast.success('Updated user status');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account permanently?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-3xl font-bold text-navy capitalize">
          {roleFilter}s Management
        </h2>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, card #..."
            className="input-field w-56"
          />
          <button type="button" onClick={load} className="btn-secondary">
            Search
          </button>
        </div>
      </div>

      {allowCreate && (
        <form onSubmit={handleCreateStaff} className="card-surface grid gap-3 p-5 sm:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={newStaff.name}
            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            className="input-field"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={newStaff.email}
            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
            className="input-field"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={newStaff.phone}
            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={newStaff.password}
            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            <UserPlus className="h-4 w-4" /> Add {roleFilter}
          </button>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Card / Joined</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Library Membership</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy">{u.name}</p>
                    <p className="text-xs text-slate">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <p className="font-mono text-navy">{u.libraryCardNumber || 'Staff'}</p>
                    <p className="text-slate">{formatDate(u.createdAt)}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleStatus(u, 'isActive')}
                      className="text-xs font-semibold underline text-navy"
                    >
                      {u.isActive ? 'Active (Deactivate)' : 'Inactive (Activate)'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <button type="button" onClick={() => toggleStatus(u, 'membershipStatus')}>
                      <StatusBadge status={u.membershipStatus} />
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(u._id)}
                      className="rounded p-1.5 text-terracotta hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
