import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, ChevronRight, FolderOpen, Folder, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const ICONS_LIST = ['Database', 'Layers', 'Settings', 'Star', 'Zap', 'BarChart3', 'folder'];

const EMPTY_FORM = { name: '', description: '', icon: 'folder', parentId: '', queryId: '', order: 0, allowedRoles: ['admin', 'user'] };

export default function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [queries, setQueries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [mRes, qRes] = await Promise.all([api.get('/modules'), api.get('/queries', { params: { limit: 100 } })]);
    setModules(mRes.data.modules || []);
    setQueries(qRes.data.queries || []);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, parentId: form.parentId || null, queryId: form.queryId || null };
      if (editId) { await api.put(`/modules/${editId}`, payload); toast.success('Module updated'); }
      else { await api.post('/modules', payload); toast.success('Module created'); }
      setShowForm(false); setEditId(null); setForm(EMPTY_FORM);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleEdit = (mod) => {
    setForm({ name: mod.name, description: mod.description || '', icon: mod.icon || 'folder', parentId: mod.parentId || '', queryId: mod.queryId?._id || '', order: mod.order || 0, allowedRoles: mod.allowedRoles || ['admin', 'user'] });
    setEditId(mod._id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete module?')) return;
    await api.delete(`/modules/${id}`);
    toast.success('Module deleted');
    load();
  };

  const rootModules = modules.filter(m => !m.parentId);
  const getChildren = (parentId) => modules.filter(m => String(m.parentId) === String(parentId));

  const ModuleRow = ({ mod, depth = 0 }) => {
    const children = getChildren(mod._id);
    const linkedQuery = queries.find(q => q._id === (mod.queryId?._id || mod.queryId));
    return (
      <>
        <div className={`flex items-center gap-3 px-4 py-2.5 hover:bg-ink-800/40 rounded-lg group transition-colors`} style={{ paddingLeft: `${16 + depth * 20}px` }}>
          {depth > 0 ? <ChevronRight size={13} className="text-ink-700 flex-shrink-0" /> : <FolderOpen size={14} className="text-acid-400/70 flex-shrink-0" />}
          <div className="flex-1 min-w-0">
            <span className="text-sm font-display font-500 text-ink-200">{mod.name}</span>
            {linkedQuery && <span className="ml-2 text-xs font-mono text-acid-400/60">→ {linkedQuery.name}</span>}
            {mod.description && <span className="ml-2 text-xs text-ink-600">{mod.description}</span>}
          </div>
          <span className="text-xs font-mono text-ink-600">order: {mod.order}</span>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => handleEdit(mod)} className="w-7 h-7 flex items-center justify-center rounded text-ink-500 hover:text-ink-100 hover:bg-ink-700 transition-all">
              <Edit2 size={12} />
            </button>
            <button onClick={() => handleDelete(mod._id)} className="w-7 h-7 flex items-center justify-center rounded text-ink-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        {children.map(child => <ModuleRow key={child._id} mod={child} depth={depth + 1} />)}
      </>
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-800 text-2xl text-ink-50">Module Manager</h1>
          <p className="text-ink-500 text-sm mt-1">Create modules and submodules to organize queries into a dynamic menu</p>
        </div>
        <button onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); }} className="btn-primary gap-1.5">
          <Plus size={15} /> New Module
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-5 mb-6 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-600 text-sm text-ink-200">{editId ? 'Edit Module' : 'New Module'}</h2>
            <button onClick={() => setShowForm(false)} className="text-ink-500 hover:text-ink-200"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" required placeholder="e.g. User Management" />
            </div>
            <div>
              <label className="label">Parent Module (optional)</label>
              <select value={form.parentId} onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))} className="input-field">
                <option value="">Root level</option>
                {modules.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Link to Query (optional)</label>
              <select value={form.queryId} onChange={e => setForm(f => ({ ...f, queryId: e.target.value }))} className="input-field">
                <option value="">No query</option>
                {queries.map(q => <option key={q._id} value={q._id}>[{q.queryType}] {q.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Icon</label>
              <select value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} className="input-field">
                {ICONS_LIST.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Description</label>
              <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field" placeholder="Optional" />
            </div>
            <div>
              <label className="label">Sort Order</label>
              <input type="number" value={form.order} onChange={e => setForm(f => ({ ...f, order: Number(e.target.value) }))} className="input-field" />
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary gap-1.5">
                {saving ? <span className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" /> : <Save size={14} />}
                {editId ? 'Update' : 'Create'} Module
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Module Tree */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-ink-800 flex items-center gap-2">
          <Folder size={14} className="text-acid-400" />
          <span className="font-display font-600 text-sm text-ink-200">Module Tree</span>
          <span className="font-mono text-xs text-ink-600 ml-auto">{modules.length} total</span>
        </div>
        <div className="p-2">
          {rootModules.length === 0 ? (
            <p className="text-center py-10 text-sm text-ink-600 font-mono">No modules yet. Create one above.</p>
          ) : (
            rootModules.map(mod => <ModuleRow key={mod._id} mod={mod} />)
          )}
        </div>
      </div>
    </div>
  );
}
