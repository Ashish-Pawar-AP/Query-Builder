import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import useQueryStore from '../store/queryStore';
import FieldBuilder from '../components/FieldBuilder';
import QueryOutputViewer from '../components/QueryOutputViewer';
import { QUERY_TYPES, buildQuery, extractPlaceholders } from '../utils/queryEngine';
import api from '../utils/api';

export default function EditQueryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchQuery, updateQuery } = useQueryStore();
  const [form, setForm] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewValues, setPreviewValues] = useState({});
  const [modules, setModules] = useState([]);
  const [versionNote, setVersionNote] = useState('');

  useEffect(() => {
    fetchQuery(id).then(q => {
      setForm({
        name: q.name, description: q.description || '', template: q.template,
        queryType: q.queryType, fields: q.fields || [], tags: q.tags || [],
        moduleId: q.moduleId?._id || '', isPublic: q.isPublic, allowedRoles: q.allowedRoles || []
      });
    }).catch(() => toast.error('Query not found'));
    api.get('/modules').then(r => setModules(r.data.modules || [])).catch(() => {});
  }, [id]);

  const placeholders = useMemo(() => extractPlaceholders(form?.template), [form?.template]);
  const previewSQL = useMemo(() => buildQuery(form?.template, previewValues), [form?.template, previewValues]);

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,/g, '');
      if (!form.tags.includes(tag)) setField('tags', [...form.tags, tag]);
      setTagInput('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateQuery(id, { ...form, moduleId: form.moduleId || undefined, versionNote: versionNote || 'Updated' });
      toast.success('Query updated!');
      navigate(`/builder/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="p-6 flex justify-center py-24"><div className="w-8 h-8 border-2 border-acid-400/30 border-t-acid-400 rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display font-800 text-2xl text-ink-50">Edit Query Template</h1>
        <p className="text-ink-500 text-sm mt-1">Changes will be saved as a new version</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-600 text-sm text-ink-200">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Query Name</label>
                <input value={form.name} onChange={e => setField('name', e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="label">Query Type</label>
                <select value={form.queryType} onChange={e => setField('queryType', e.target.value)} className="input-field">
                  {QUERY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Module</label>
                <select value={form.moduleId} onChange={e => setField('moduleId', e.target.value)} className="input-field">
                  <option value="">No module</option>
                  {modules.filter(m => !m.parentId).map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">Description</label>
                <textarea value={form.description} onChange={e => setField('description', e.target.value)} rows={2} className="input-field resize-none" />
              </div>
              <div className="col-span-2">
                <label className="label">Version Note</label>
                <input value={versionNote} onChange={e => setVersionNote(e.target.value)} placeholder="What changed in this version?" className="input-field" />
              </div>
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-600 text-sm text-ink-200">SQL Template</h2>
              <span className="text-xs font-mono text-ink-600">Use {`{{field_name}}`}</span>
            </div>
            <textarea
              value={form.template}
              onChange={e => setField('template', e.target.value)}
              rows={5}
              className="input-field resize-none font-mono text-xs"
              required
            />
            {placeholders.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {placeholders.map(p => (
                  <span key={p} className="font-mono text-xs px-2 py-0.5 bg-acid-400/10 text-acid-300 border border-acid-400/20 rounded">{`{{${p}}}`}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="font-display font-600 text-sm text-ink-200">Tags & Settings</h2>
            <div>
              <label className="label flex items-center gap-1.5"><Tag size={11} /> Tags</label>
              <div className="flex flex-wrap gap-1.5 p-2 bg-ink-950 border border-ink-700 rounded-lg min-h-[42px]">
                {form.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 px-2 py-0.5 bg-ink-800 text-ink-300 rounded-md text-xs">
                    #{tag}
                    <button type="button" onClick={() => setField('tags', form.tags.filter(t => t !== tag))}><X size={10} /></button>
                  </span>
                ))}
                <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="Add tag..." className="bg-transparent text-sm text-ink-300 outline-none placeholder-ink-600 min-w-[120px]" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="public" checked={form.isPublic} onChange={e => setField('isPublic', e.target.checked)} className="accent-acid-400" />
              <label htmlFor="public" className="text-sm text-ink-300">Public (visible to all users)</label>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="font-display font-600 text-sm text-ink-200 mb-4">Dynamic Fields</h2>
            <FieldBuilder fields={form.fields} onChange={fields => setField('fields', fields)} />
          </div>
          <div className="card p-5">
            <h2 className="font-display font-600 text-sm text-ink-200 mb-4">Live Preview</h2>
            {form.fields.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-2">
                {form.fields.map(f => (
                  <input key={f.name} placeholder={f.label || f.name} value={previewValues[f.name] || ''} onChange={e => setPreviewValues(v => ({ ...v, [f.name]: e.target.value }))} className="input-field text-xs" />
                ))}
              </div>
            )}
            <QueryOutputViewer sql={previewSQL} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 text-base">
            {saving ? <span className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
