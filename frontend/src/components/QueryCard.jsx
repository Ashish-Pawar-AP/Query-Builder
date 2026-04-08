import { useNavigate } from 'react-router-dom';
import { Star, Edit2, Trash2, Play, Clock, BarChart2 } from 'lucide-react';
import { queryTypeBadgeClass } from '../utils/queryEngine';
import useAuthStore from '../store/authStore';
import useQueryStore from '../store/queryStore';
import toast from 'react-hot-toast';

export default function QueryCard({ query, onDelete, showFavorite = true }) {
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();
  const { toggleFavorite, isFavorite } = useQueryStore();
  const fav = isFavorite(query._id);

  const handleFavorite = async (e) => {
    e.stopPropagation();
    const result = await toggleFavorite(query._id);
    toast.success(result ? 'Added to favorites' : 'Removed from favorites');
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(query._id);
  };

  return (
    <div
      onClick={() => navigate(`/builder/${query._id}`)}
      className="card-hover group p-4 flex flex-col gap-3 animate-fade-up"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={queryTypeBadgeClass(query.queryType)}>{query.queryType}</span>
            {query.moduleId && (
              <span className="badge bg-ink-800 text-ink-400 border border-ink-700">{query.moduleId.name}</span>
            )}
          </div>
          <h3 className="font-display font-600 text-ink-100 text-sm truncate group-hover:text-acid-300 transition-colors">
            {query.name}
          </h3>
          {query.description && (
            <p className="text-xs text-ink-500 mt-0.5 line-clamp-2">{query.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {showFavorite && (
            <button onClick={handleFavorite} className={`w-7 h-7 flex items-center justify-center rounded-lg transition-all ${fav ? 'text-yellow-400 bg-yellow-400/10' : 'text-ink-600 hover:text-yellow-400 hover:bg-ink-800'}`}>
              <Star size={13} fill={fav ? 'currentColor' : 'none'} />
            </button>
          )}
          {isAdmin() && (
            <>
              <button
                onClick={e => { e.stopPropagation(); navigate(`/queries/${query._id}/edit`); }}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-ink-600 hover:text-ink-200 hover:bg-ink-800 transition-all"
              >
                <Edit2 size={13} />
              </button>
              <button onClick={handleDelete} className="w-7 h-7 flex items-center justify-center rounded-lg text-ink-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <Trash2 size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Template preview */}
      <div className="font-mono text-xs text-ink-500 bg-ink-950/60 rounded-lg px-3 py-2 truncate border border-ink-800/50">
        {query.template}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-ink-600">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><BarChart2 size={11} /> {query.usageCount} uses</span>
          <span className="flex items-center gap-1"><Clock size={11} /> {new Date(query.createdAt).toLocaleDateString()}</span>
        </div>
        {query.fields?.length > 0 && (
          <span className="font-mono">{query.fields.length} field{query.fields.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      <button
        onClick={e => { e.stopPropagation(); navigate(`/builder/${query._id}`); }}
        className="btn-primary w-full justify-center text-xs py-2 opacity-0 group-hover:opacity-100 transition-all duration-200 -mt-1"
      >
        <Play size={12} />
        Open Builder
      </button>
    </div>
  );
}
