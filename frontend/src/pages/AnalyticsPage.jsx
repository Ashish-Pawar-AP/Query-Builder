import { useState, useEffect } from 'react';
import { BarChart2, Users, Database, Zap, TrendingUp, Clock } from 'lucide-react';
import api from '../utils/api';
import { queryTypeBadgeClass } from '../utils/queryEngine';

const StatCard = ({ label, value, icon: Icon, color = 'acid' }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color === 'acid' ? 'bg-acid-400/10' : color === 'blue' ? 'bg-blue-500/10' : color === 'green' ? 'bg-green-500/10' : 'bg-purple-500/10'}`}>
      <Icon size={18} className={color === 'acid' ? 'text-acid-400' : color === 'blue' ? 'text-blue-400' : color === 'green' ? 'text-green-400' : 'text-purple-400'} />
    </div>
    <div>
      <p className="font-display font-800 text-2xl text-ink-50">{value ?? '—'}</p>
      <p className="text-xs text-ink-500 font-display font-500 mt-0.5">{label}</p>
    </div>
  </div>
);

const BarMini = ({ value, max, label }) => (
  <div className="flex items-center gap-3">
    <span className="text-xs text-ink-400 w-36 truncate font-display">{label}</span>
    <div className="flex-1 h-1.5 bg-ink-800 rounded-full overflow-hidden">
      <div className="h-full bg-acid-400 rounded-full transition-all duration-700" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
    <span className="text-xs font-mono text-ink-500 w-8 text-right">{value}</span>
  </div>
);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/activity/analytics').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 flex justify-center py-24"><div className="w-8 h-8 border-2 border-acid-400/30 border-t-acid-400 rounded-full animate-spin" /></div>;

  const maxUsage = data?.topQueries?.[0]?.usageCount || 1;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-800 text-2xl text-ink-50">Analytics</h1>
        <p className="text-ink-500 text-sm mt-1">System usage overview and activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Queries" value={data?.totalQueries} icon={Database} color="acid" />
        <StatCard label="Total Users" value={data?.totalUsers} icon={Users} color="blue" />
        <StatCard label="Total Executions" value={data?.totalUsage} icon={Zap} color="green" />
        <StatCard label="Query Types" value={data?.queryTypeBreakdown?.length} icon={BarChart2} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Queries */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={15} className="text-acid-400" />
            <h2 className="font-display font-600 text-sm text-ink-200">Most Used Queries</h2>
          </div>
          <div className="space-y-3">
            {data?.topQueries?.length > 0 ? data.topQueries.map(q => (
              <BarMini key={q._id} label={q.name} value={q.usageCount} max={maxUsage} />
            )) : <p className="text-xs text-ink-600 font-mono">No usage data yet.</p>}
          </div>
        </div>

        {/* Query Type Breakdown */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 size={15} className="text-acid-400" />
            <h2 className="font-display font-600 text-sm text-ink-200">Query Type Breakdown</h2>
          </div>
          <div className="space-y-3">
            {data?.queryTypeBreakdown?.map(item => (
              <div key={item._id} className="flex items-center gap-3">
                <span className={queryTypeBadgeClass(item._id)}>{item._id}</span>
                <div className="flex-1 h-1.5 bg-ink-800 rounded-full overflow-hidden">
                  <div className="h-full bg-acid-400/60 rounded-full" style={{ width: `${(item.count / (data.totalQueries || 1)) * 100}%` }} />
                </div>
                <span className="text-xs font-mono text-ink-500">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-5">
            <Clock size={15} className="text-acid-400" />
            <h2 className="font-display font-600 text-sm text-ink-200">Recent Activity</h2>
          </div>
          <div className="space-y-1">
            {data?.recentActivity?.map((act, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2 hover:bg-ink-800/40 rounded-lg transition-colors">
                <div className="w-6 h-6 rounded-md bg-ink-800 flex items-center justify-center text-xs font-display font-700 text-acid-400 flex-shrink-0">
                  {act.user?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-ink-300 font-display">{act.user?.name || 'Unknown'}</span>
                  <span className="text-xs text-ink-600 mx-1.5">·</span>
                  <span className={`text-xs font-mono ${act.action === 'query_used' ? 'text-green-400' : act.action === 'query_created' ? 'text-acid-400' : act.action === 'query_deleted' ? 'text-red-400' : 'text-ink-400'}`}>
                    {act.action.replace(/_/g, ' ')}
                  </span>
                  {act.queryId && <span className="text-xs text-ink-500 ml-1.5">— {act.queryId.name}</span>}
                </div>
                <span className="text-xs text-ink-600 font-mono flex-shrink-0">{new Date(act.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
            {!data?.recentActivity?.length && <p className="text-xs text-ink-600 font-mono text-center py-4">No activity yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
