import { useState } from 'react';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/formatters';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-6">
        <p className="section-kicker">Get In Touch</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Contact BookNest</h1>
        <p className="mt-2 text-sm text-slate">
          Questions about an order, library membership, bulk acquisitions, or book recommendations? Write to our desk.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-terracotta" />
              <div>
                <h3 className="text-sm font-semibold text-navy">Bookshop &amp; Reading Room</h3>
                <p className="mt-1 text-sm text-slate">
                  42 Heritage Arcade, Church Street, Bengaluru 560001
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-terracotta" />
              <div>
                <h3 className="text-sm font-semibold text-navy">Telephone</h3>
                <p className="mt-1 text-sm text-slate">+91 80 4120 8890</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-terracotta" />
              <div>
                <h3 className="text-sm font-semibold text-navy">Editorial &amp; Library Desk</h3>
                <p className="mt-1 text-sm text-slate">concierge@booknest.local</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-terracotta" />
              <div>
                <h3 className="text-sm font-semibold text-navy">Opening Hours</h3>
                <p className="mt-1 text-sm text-slate">
                  Mon – Sat: 9:30 AM – 8:30 PM<br />
                  Sunday: 10:30 AM – 6:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-2xl font-bold text-navy">Send a Message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="Jane Austen"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="jane@example.com"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Subject</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input-field"
              placeholder="Order inquiry or Library membership"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Message</label>
            <textarea
              rows={5}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-field"
              placeholder="How may we assist you?"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
