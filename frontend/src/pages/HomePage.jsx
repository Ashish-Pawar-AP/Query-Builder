import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, RefreshCw, Star, Clock, Zap } from 'lucide-react';
import useQueryStore from '../store/queryStore';
import useAuthStore from '../store/authStore';
import QueryCard from '../components/QueryCard';
import toast from 'react-hot-toast';
import { QUERY_TYPES } from '../utils/queryEngine';

const Skeleton = () => (
  <div className="card p-4 space-y-3 animate-pulse">
    <div className="flex gap-2"><div className="h-5 w-16 bg-ink-800 rounded-md shimmer-bg" /><div className="h-5 w-24 bg-ink-800 rounded-md shimmer-bg" /></div>
    <div className="h-4 w-3/4 bg-ink-800 rounded shimmer-bg" />
    <div className="h-8 bg-ink-800 rounded-lg shimmer-bg" />
    <div className="h-3 w-1/2 bg-ink-800 rounded shimmer-bg" />
  </div>
);

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [tab, setTab] = useState('all');
  const { queries, loading, fetchQueries, deleteQuery, fetchUserActivity, recentQueries, favorites } = useQueryStore();
  const { isAdmin } = useAuthStore();

  const loadQueries = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (typeFilter) params.type = typeFilter;
    fetchQueries(params);
  }, [search, typeFilter]);

  useEffect(() => { loadQueries(); }, [loadQueries]);
  useEffect(() => { fetchUserActivity(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this query?')) return;
    await deleteQuery(id);
    toast.success('Query deleted');
    loadQueries();
  };

  const favoriteIds = new Set(favorites);
  const favoriteQueries = queries.filter(q => favoriteIds.has(q._id));
  const recentQueryIds = recentQueries.map(r => r.query?._id).filter(Boolean);
  const recentList = recentQueryIds.map(id => queries.find(q => q._id === id)).filter(Boolean);

  const displayQueries = tab === 'favorites' ? favoriteQueries : tab === 'recent' ? recentList : queries;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-800 text-2xl text-ink-50">Query Library</h1>
          <p className="text-ink-500 text-sm mt-1">Select a template to build and copy SQL queries</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-ink-500 font-mono bg-ink-900 border border-ink-800 rounded-lg px-3 py-2">
          <Zap size={12} className="text-acid-400" />
          {queries.length} templates
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search queries..."
            className="input-field pl-9 w-full"
          />
        </div>
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field pl-9 pr-4 appearance-none min-w-[140px]">
            <option value="">All Types</option>
            {QUERY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button onClick={loadQueries} className="btn-secondary gap-1.5">
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-ink-900 border border-ink-800 rounded-lg w-fit">
        {[
          { key: 'all', label: 'All', count: queries.length },
          { key: 'favorites', label: 'Favorites', icon: Star, count: favoriteQueries.length },
          { key: 'recent', label: 'Recent', icon: Clock, count: recentList.length },
        ].map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-display font-600 transition-all ${tab === key ? 'bg-ink-700 text-ink-100' : 'text-ink-500 hover:text-ink-300'}`}
          >
            {Icon && <Icon size={11} />}
            {label}
            <span className={`px-1.5 py-0.5 rounded text-xs font-mono ${tab === key ? 'bg-ink-600 text-ink-200' : 'bg-ink-800 text-ink-500'}`}>{count}</span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}
        </div>
      ) : displayQueries.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-ink-900 border border-ink-800 flex items-center justify-center mx-auto mb-4">
            <Search size={24} className="text-ink-600" />
          </div>
          <h3 className="font-display font-600 text-ink-300 mb-1">
            {tab === 'favorites' ? 'No favorites yet' : tab === 'recent' ? 'No recent queries' : 'No queries found'}
          </h3>
          <p className="text-sm text-ink-600">
            {tab === 'all' && isAdmin() ? 'Create your first query template to get started.' : 'Try adjusting your filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayQueries.map(query => (
            <QueryCard key={query._id} query={query} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
