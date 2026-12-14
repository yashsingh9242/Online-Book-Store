import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/activity-logs')
      .then((res) => setLogs(res.data.logs || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-bold text-navy">Activity Logs</h2>
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-beige bg-cream/60 uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-3 text-slate">{formatDate(log.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className="font-semibold text-navy">{log.user?.name || 'System'}</span>{' '}
                  <span className="text-slate">({log.role})</span>
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-terracotta">{log.action}</td>
                <td className="px-4 py-3 text-slate">{log.entityType}</td>
                <td className="px-4 py-3 text-charcoal">{log.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
