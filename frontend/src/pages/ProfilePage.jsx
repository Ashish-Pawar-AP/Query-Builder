import { useState, useEffect } from 'react';
import { User, Star, Clock, Save, Shield, Mail, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useQueryStore from '../store/queryStore';
import api from '../utils/api';
import { queryTypeBadgeClass } from '../utils/queryEngine';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { fetchUserActivity, recentQueries, favorites } = useQueryStore();
  const [form, setForm] = useState({ name: user?.name || '', password: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('favorites');
  const navigate = useNavigate();

  useEffect(() => { fetchUserActivity(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setSaving(true);
    try {
      const payload = { name: form.name };
      if (form.password) payload.password = form.password;
      await api.put('/auth/profile', payload);
      toast.success('Profile updated');
      setForm(f => ({ ...f, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const favList = Array.isArray(favorites) && typeof favorites[0] === 'object' ? favorites : [];
  const recentList = recentQueries?.filter(r => r.query)?.map(r => r.query) || [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-800 text-2xl text-ink-50">Profile</h1>
        <p className="text-ink-500 text-sm mt-1">Manage your account and view your activity</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile Card + Edit */}
        <div className="space-y-5">
          {/* Avatar card */}
          <div className="card p-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-acid-400/30 to-ink-700 flex items-center justify-center mx-auto mb-3 border border-acid-400/20">
              <span className="font-display font-800 text-2xl text-acid-400">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <h2 className="font-display font-700 text-ink-50">{user?.name}</h2>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <Mail size={11} className="text-ink-500" />
              <span className="text-xs text-ink-500">{user?.email}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-2">
              <Shield size={11} className={user?.role === 'admin' ? 'text-acid-400' : 'text-ink-500'} />
              <span className={`text-xs font-display font-600 uppercase tracking-wide ${user?.role === 'admin' ? 'text-acid-400' : 'text-ink-500'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          {/* Edit form */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Edit2 size={14} className="text-acid-400" />
              <h3 className="font-display font-600 text-sm text-ink-200">Edit Profile</h3>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="label">Display Name</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">New Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Leave blank to keep current"
                  className="input-field"
                />
              </div>
              {form.password && (
                <div>
                  <label className="label">Confirm Password</label>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    className="input-field"
                  />
                </div>
              )}
              <button type="submit" disabled={saving} className="btn-primary w-full justify-center gap-1.5">
                {saving
                  ? <span className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" />
                  : <Save size={13} />}
                Save Changes
              </button>
            </form>
          </div>
        </div>

        {/* Right: Favorites & Recent */}
        <div className="lg:col-span-2">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-ink-900 border border-ink-800 rounded-lg w-fit mb-5">
            {[
              { key: 'favorites', label: 'Favorites', icon: Star },
              { key: 'recent', label: 'Recent', icon: Clock },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-display font-600 transition-all ${tab === key ? 'bg-ink-700 text-ink-100' : 'text-ink-500 hover:text-ink-300'}`}
              >
                <Icon size={11} />
                {label}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-2">
            {tab === 'favorites' ? (
              favList.length === 0 ? (
                <EmptyState icon={Star} message="No favorites yet" sub="Star queries from the library to save them here" />
              ) : favList.map(q => (
                <QueryRow key={q._id} query={q} onClick={() => navigate(`/builder/${q._id}`)} />
              ))
            ) : (
              recentList.length === 0 ? (
                <EmptyState icon={Clock} message="No recent queries" sub="Queries you use will appear here" />
              ) : recentList.map(q => q && (
                <QueryRow key={q._id} query={q} onClick={() => navigate(`/builder/${q._id}`)} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function QueryRow({ query, onClick }) {
  return (
    <div
      onClick={onClick}
      className="card-hover p-3.5 flex items-center gap-3"
    >
      <span className={queryTypeBadgeClass(query.queryType)}>{query.queryType}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-display font-600 text-ink-200 truncate">{query.name}</p>
        {query.description && <p className="text-xs text-ink-500 truncate mt-0.5">{query.description}</p>}
      </div>
      <span className="text-xs text-ink-600 font-mono flex-shrink-0">{query.usageCount ?? 0} uses</span>
    </div>
  );
}

function EmptyState({ icon: Icon, message, sub }) {
  return (
    <div className="text-center py-16">
      <div className="w-12 h-12 rounded-xl bg-ink-900 border border-ink-800 flex items-center justify-center mx-auto mb-3">
        <Icon size={20} className="text-ink-600" />
      </div>
      <p className="font-display font-600 text-ink-400 text-sm">{message}</p>
      <p className="text-xs text-ink-600 mt-1">{sub}</p>
    </div>
  );
}
