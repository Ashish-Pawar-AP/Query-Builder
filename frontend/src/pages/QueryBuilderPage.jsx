import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, Edit2, RotateCcw, ChevronDown, ChevronRight, History } from 'lucide-react';
import toast from 'react-hot-toast';
import useQueryStore from '../store/queryStore';
import useAuthStore from '../store/authStore';
import DynamicForm from '../components/DynamicForm';
import QueryOutputViewer from '../components/QueryOutputViewer';
import { buildQuery, validateFields, queryTypeBadgeClass } from '../utils/queryEngine';

export default function QueryBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchQuery, currentQuery, trackUsage, toggleFavorite, isFavorite, rollback } = useQueryStore();
  const { isAdmin } = useAuthStore();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchQuery(id).then(q => {
      const defaults = {};
      q.fields?.forEach(f => { if (f.defaultValue) defaults[f.name] = f.defaultValue; });
      setValues(defaults);
      setFav(isFavorite(q._id));
    }).catch(() => toast.error('Query not found')).finally(() => setLoading(false));
  }, [id]);

  const generatedSQL = useMemo(() => buildQuery(currentQuery?.template, values), [currentQuery?.template, values]);

  const handleChange = (name, value) => {
    setValues(v => ({ ...v, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: null }));
  };

  const handleGenerate = () => {
    const errs = validateFields(currentQuery?.fields, values);
    if (Object.keys(errs).length > 0) { setErrors(errs); toast.error('Please fill required fields'); return; }
    trackUsage(id, { values });
    toast.success('Query generated & usage tracked');
  };

  const handleFavorite = async () => {
    const result = await toggleFavorite(id);
    setFav(result);
    toast.success(result ? 'Added to favorites' : 'Removed from favorites');
  };

  const handleRollback = async (versionIdx) => {
    if (!window.confirm('Rollback to this version?')) return;
    await rollback(id, versionIdx);
    toast.success('Rolled back successfully');
    setShowHistory(false);
  };

  const handleReset = () => { 
    const defaults = {};
    currentQuery?.fields?.forEach(f => { if (f.defaultValue) defaults[f.name] = f.defaultValue; });
    setValues(defaults);
    setErrors({});
  };

  if (loading) return (
    <div className="p-6 flex items-center justify-center py-24">
      <div className="w-8 h-8 border-2 border-acid-400/30 border-t-acid-400 rounded-full animate-spin" />
    </div>
  );

  if (!currentQuery) return (
    <div className="p-6 text-center py-24">
      <p className="text-ink-400">Query not found.</p>
      <Link to="/" className="btn-secondary mt-4">Go back</Link>
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-200 mb-6 transition-colors">
        <ArrowLeft size={14} />
        Back to Library
      </button>

      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={queryTypeBadgeClass(currentQuery.queryType)}>{currentQuery.queryType}</span>
            {currentQuery.moduleId && (
              <span className="badge bg-ink-800 text-ink-400 border border-ink-700">{currentQuery.moduleId.name}</span>
            )}
            {currentQuery.tags?.map(tag => (
              <span key={tag} className="badge bg-ink-800/80 text-ink-500 border border-ink-800">#{tag}</span>
            ))}
          </div>
          <h1 className="font-display font-800 text-xl text-ink-50">{currentQuery.name}</h1>
          {currentQuery.description && <p className="text-ink-500 text-sm mt-1">{currentQuery.description}</p>}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={handleFavorite} className={`btn-secondary text-xs py-1.5 gap-1.5 ${fav ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10' : ''}`}>
            <Star size={13} fill={fav ? 'currentColor' : 'none'} />
            {fav ? 'Saved' : 'Save'}
          </button>
          {isAdmin() && (
            <>
              <Link to={`/queries/${id}/edit`} className="btn-secondary text-xs py-1.5 gap-1.5">
                <Edit2 size={13} /> Edit
              </Link>
              {currentQuery.versions?.length > 0 && (
                <button onClick={() => setShowHistory(v => !v)} className="btn-secondary text-xs py-1.5 gap-1.5">
                  <History size={13} /> History ({currentQuery.versions.length})
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Version History Panel */}
      {showHistory && (
        <div className="card p-4 mb-6 space-y-2">
          <h3 className="font-display font-600 text-sm text-ink-200 mb-3">Version History</h3>
          {currentQuery.versions.map((v, idx) => (
            <div key={idx} className="flex items-center gap-3 p-2.5 bg-ink-800/50 rounded-lg">
              <div className="flex-1">
                <p className="text-xs font-mono text-ink-300">{v.versionNote || 'No note'}</p>
                <p className="text-xs text-ink-600 mt-0.5">{new Date(v.modifiedAt).toLocaleString()}</p>
              </div>
              <button onClick={() => handleRollback(idx)} className="btn-secondary text-xs py-1 gap-1">
                <RotateCcw size={11} /> Rollback
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Template & Form */}
        <div className="space-y-5">
          {/* Template preview */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-600 text-sm text-ink-200">Template</h2>
              <span className="text-xs font-mono text-ink-600">{currentQuery.fields?.length || 0} placeholders</span>
            </div>
            <div className="font-mono text-xs text-ink-400 bg-ink-950/60 rounded-lg p-3 border border-ink-800 whitespace-pre-wrap break-all leading-relaxed">
              {currentQuery.template}
            </div>
          </div>

          {/* Form */}
          {currentQuery.fields?.length > 0 && (
            <div className="card p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-600 text-sm text-ink-200">Fill Parameters</h2>
                <button onClick={handleReset} className="flex items-center gap-1 text-xs text-ink-500 hover:text-ink-300 transition-colors">
                  <RotateCcw size={11} /> Reset
                </button>
              </div>
              <DynamicForm fields={currentQuery.fields} values={values} onChange={handleChange} errors={errors} />
              <button onClick={handleGenerate} className="btn-primary w-full justify-center mt-4">
                Generate & Track Usage
              </button>
            </div>
          )}
        </div>

        {/* Right: Output */}
        <div className="card p-4 h-fit sticky top-4">
          <QueryOutputViewer sql={generatedSQL} />
          {/* Live preview indicator */}
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-ink-800">
            <div className="w-1.5 h-1.5 rounded-full bg-acid-400 animate-pulse" />
            <span className="text-xs text-ink-600 font-mono">Live preview — updates as you type</span>
          </div>
        </div>
      </div>
    </div>
  );
}
