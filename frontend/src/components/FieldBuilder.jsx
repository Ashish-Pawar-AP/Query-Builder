import { useState } from 'react';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from 'lucide-react';
import { FIELD_TYPES } from '../utils/queryEngine';

const EMPTY_FIELD = { name: '', label: '', type: 'text', options: [], placeholder: '', required: false, defaultValue: '' };

export default function FieldBuilder({ fields = [], onChange }) {
  const [expanded, setExpanded] = useState(null);

  const addField = () => {
    const newFields = [...fields, { ...EMPTY_FIELD }];
    onChange(newFields);
    setExpanded(newFields.length - 1);
  };

  const removeField = (idx) => {
    onChange(fields.filter((_, i) => i !== idx));
    if (expanded === idx) setExpanded(null);
  };

  const updateField = (idx, key, value) => {
    const updated = fields.map((f, i) => i === idx ? { ...f, [key]: value } : f);
    onChange(updated);
  };

  const addOption = (idx) => {
    const opts = [...(fields[idx].options || []), { label: '', value: '' }];
    updateField(idx, 'options', opts);
  };

  const updateOption = (fieldIdx, optIdx, key, value) => {
    const opts = fields[fieldIdx].options.map((o, i) => i === optIdx ? { ...o, [key]: value } : o);
    updateField(fieldIdx, 'options', opts);
  };

  const removeOption = (fieldIdx, optIdx) => {
    updateField(fieldIdx, 'options', fields[fieldIdx].options.filter((_, i) => i !== optIdx));
  };

  return (
    <div className="space-y-2">
      {fields.map((field, idx) => (
        <div key={idx} className="card border-ink-700/50 overflow-hidden">
          <div
            className="flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-ink-800/40 transition-colors"
            onClick={() => setExpanded(expanded === idx ? null : idx)}
          >
            <GripVertical size={14} className="text-ink-600" />
            <span className="font-mono text-xs text-acid-400/80 font-600 w-20 truncate">{field.name || 'field_name'}</span>
            <span className="text-xs text-ink-400 flex-1 truncate">{field.label || 'Untitled Field'}</span>
            <span className="badge bg-ink-800 text-ink-400 border border-ink-700 text-xs">{field.type}</span>
            {field.required && <span className="text-red-400 text-xs">required</span>}
            <button onClick={e => { e.stopPropagation(); removeField(idx); }} className="text-ink-600 hover:text-red-400 transition-colors ml-1">
              <Trash2 size={13} />
            </button>
            {expanded === idx ? <ChevronUp size={14} className="text-ink-500" /> : <ChevronDown size={14} className="text-ink-500" />}
          </div>

          {expanded === idx && (
            <div className="px-3 pb-3 border-t border-ink-800 pt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="label">Field Name (placeholder key)</label>
                <input
                  value={field.name}
                  onChange={e => updateField(idx, 'name', e.target.value.replace(/\s+/g, '_').toLowerCase())}
                  placeholder="e.g. user_status"
                  className="input-field font-mono text-xs"
                />
              </div>
              <div>
                <label className="label">Label</label>
                <input value={field.label} onChange={e => updateField(idx, 'label', e.target.value)} placeholder="Display label" className="input-field" />
              </div>
              <div>
                <label className="label">Type</label>
                <select value={field.type} onChange={e => updateField(idx, 'type', e.target.value)} className="input-field">
                  {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Placeholder</label>
                <input value={field.placeholder} onChange={e => updateField(idx, 'placeholder', e.target.value)} placeholder="Input hint text" className="input-field" />
              </div>
              <div>
                <label className="label">Default Value</label>
                <input value={field.defaultValue} onChange={e => updateField(idx, 'defaultValue', e.target.value)} placeholder="Optional default" className="input-field" />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input type="checkbox" id={`req-${idx}`} checked={field.required} onChange={e => updateField(idx, 'required', e.target.checked)} className="accent-acid-400" />
                <label htmlFor={`req-${idx}`} className="text-sm text-ink-300">Required field</label>
              </div>

              {field.type === 'dropdown' && (
                <div className="col-span-2">
                  <label className="label">Options</label>
                  <div className="space-y-2">
                    {field.options?.map((opt, optIdx) => (
                      <div key={optIdx} className="flex gap-2">
                        <input value={opt.label} onChange={e => updateOption(idx, optIdx, 'label', e.target.value)} placeholder="Label" className="input-field text-xs" />
                        <input value={opt.value} onChange={e => updateOption(idx, optIdx, 'value', e.target.value)} placeholder="Value" className="input-field text-xs font-mono" />
                        <button onClick={() => removeOption(idx, optIdx)} className="text-ink-600 hover:text-red-400 flex-shrink-0">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => addOption(idx)} className="btn-secondary text-xs py-1.5 gap-1">
                      <Plus size={11} /> Add Option
                    </button>
                  </div>
                </div>
              )}

              {(field.type === 'number') && (
                <div className="col-span-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Min Value</label>
                    <input type="number" value={field.validation?.min ?? ''} onChange={e => updateField(idx, 'validation', { ...field.validation, min: e.target.value ? Number(e.target.value) : undefined })} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Max Value</label>
                    <input type="number" value={field.validation?.max ?? ''} onChange={e => updateField(idx, 'validation', { ...field.validation, max: e.target.value ? Number(e.target.value) : undefined })} className="input-field" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      <button onClick={addField} className="btn-secondary w-full justify-center text-sm gap-1.5 border-dashed">
        <Plus size={14} />
        Add Field
      </button>
    </div>
  );
}
