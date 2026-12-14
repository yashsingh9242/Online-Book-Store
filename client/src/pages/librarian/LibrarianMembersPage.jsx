import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function LibrarianMembersPage() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/users?role=customer&limit=50&search=${encodeURIComponent(search)}`
      );
      setMembers(data.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleMembership = async (member) => {
    const nextStatus = member.membershipStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.put(`/users/${member._id}`, { membershipStatus: nextStatus });
      toast.success(`Membership marked ${nextStatus}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateBorrowLimit = async (member, limit) => {
    try {
      await api.put(`/users/${member._id}`, { maxBorrowLimit: Number(limit) });
      toast.success('Borrow limit updated');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-3xl font-bold text-navy">Library Members</h2>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, card #..."
            className="input-field w-56"
          />
          <button type="button" onClick={load} className="btn-secondary">
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Library Card</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Max Limit</th>
                <th className="px-4 py-3">Membership</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {members.map((m) => (
                <tr key={m._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{m.name}</p>
                    <p className="text-xs text-slate">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-navy">
                    {m.libraryCardNumber}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">{formatDate(m.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={m.maxBorrowLimit || 4}
                      onChange={(e) => updateBorrowLimit(m, e.target.value)}
                      className="input-field w-20 py-1 text-xs"
                    >
                      {[2, 4, 6, 8, 10].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => toggleMembership(m)}>
                      <StatusBadge status={m.membershipStatus} />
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
