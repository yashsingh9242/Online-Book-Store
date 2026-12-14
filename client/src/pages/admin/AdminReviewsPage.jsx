import { useEffect, useState } from 'react';
import { Trash2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);

  const load = () => {
    api
      .get('/reviews')
      .then((res) => setReviews(res.data.reviews || []))
      .catch((err) => toast.error(getErrorMessage(err)));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleApproval = async (rev) => {
    await api.put(`/reviews/${rev._id}/approval`, { isApproved: !rev.isApproved });
    toast.success('Review visibility updated');
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/reviews/${id}`);
    toast.success('Review deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-bold text-navy">Reviews Moderation</h2>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Reviewer</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {reviews.map((rev) => (
              <tr key={rev._id}>
                <td className="px-4 py-3 font-medium text-navy">{rev.book?.title}</td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-semibold text-navy">{rev.user?.name}</p>
                  <p className="text-slate">{formatDate(rev.createdAt)}</p>
                </td>
                <td className="px-4 py-3 font-bold text-amberwarm">{rev.rating}★</td>
                <td className="px-4 py-3 max-w-xs text-xs text-slate">{rev.comment}</td>
                <td className="px-4 py-3 text-xs font-semibold">
                  {rev.isApproved ? (
                    <span className="text-sage">Published</span>
                  ) : (
                    <span className="text-rose-700">Hidden</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleApproval(rev)}
                    className="mr-2 rounded p-1.5 text-navy hover:bg-cream"
                    title="Toggle visibility"
                  >
                    {rev.isApproved ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rev._id)}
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
    </div>
  );
}
