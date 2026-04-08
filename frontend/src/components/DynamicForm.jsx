import { Calendar, ChevronDown, Type, Hash, AlignLeft } from 'lucide-react';

const FIELD_ICONS = {
  text: Type,
  number: Hash,
  date: Calendar,
  dropdown: ChevronDown,
  textarea: AlignLeft,
};

export default function DynamicForm({ fields = [], values = {}, onChange, errors = {} }) {
  if (!fields.length) return (
    <div className="text-center py-8 text-ink-500 font-mono text-sm">
      No dynamic fields defined for this query.
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {fields.map(field => {
        const Icon = FIELD_ICONS[field.type] || Type;
        const error = errors[field.name];
        return (
          <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
            <label className="label flex items-center gap-1.5">
              <Icon size={11} className="text-ink-600" />
              {field.label}
              {field.required && <span className="text-red-400 ml-0.5">*</span>}
            </label>

            {field.type === 'dropdown' ? (
              <select
                value={values[field.name] || ''}
                onChange={e => onChange(field.name, e.target.value)}
                className={`input-field ${error ? 'border-red-500/50' : ''}`}
              >
                <option value="">Select {field.label}...</option>
                {field.options?.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                value={values[field.name] || ''}
                onChange={e => onChange(field.name, e.target.value)}
                placeholder={field.placeholder || `Enter ${field.label}...`}
                rows={3}
                className={`input-field resize-none ${error ? 'border-red-500/50' : ''}`}
              />
            ) : (
              <input
                type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                value={values[field.name] || ''}
                onChange={e => onChange(field.name, e.target.value)}
                placeholder={field.placeholder || `Enter ${field.label}...`}
                min={field.validation?.min}
                max={field.validation?.max}
                className={`input-field ${error ? 'border-red-500/50' : ''}`}
              />
            )}
            {error && <p className="mt-1 text-xs text-red-400 font-mono">{error}</p>}
          </div>
        );
      })}
    </div>
  );
}
