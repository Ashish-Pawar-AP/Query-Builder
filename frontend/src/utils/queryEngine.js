/**
 * Replaces {{placeholder}} tokens in a query template with user-provided values.
 */
export const buildQuery = (template, values) => {
  if (!template) return '';
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const val = values[key];
    if (val === undefined || val === null || val === '') return match;
    return val;
  });
};

/**
 * Extracts all {{placeholder}} names from a template string.
 */
export const extractPlaceholders = (template) => {
  if (!template) return [];
  const matches = [...template.matchAll(/\{\{(\w+)\}\}/g)];
  return [...new Set(matches.map(m => m[1]))];
};

/**
 * Returns whether all required fields have values.
 */
export const validateFields = (fields, values) => {
  const errors = {};
  fields?.forEach(field => {
    if (field.required && !values[field.name]) {
      errors[field.name] = `${field.label} is required`;
    }
    if (field.type === 'number' && values[field.name]) {
      const num = Number(values[field.name]);
      if (field.validation?.min !== undefined && num < field.validation.min)
        errors[field.name] = `Minimum value is ${field.validation.min}`;
      if (field.validation?.max !== undefined && num > field.validation.max)
        errors[field.name] = `Maximum value is ${field.validation.max}`;
    }
  });
  return errors;
};

/**
 * SQL keyword highlighting — returns array of token objects.
 */
const SQL_KEYWORDS = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|LIKE|IS|NULL|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|AS|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CREATE|TABLE|DROP|ALTER|INDEX|PRIMARY|KEY|FOREIGN|REFERENCES|CASCADE|DEFAULT|UNIQUE)\b/gi;

export const highlightSQL = (sql) => {
  if (!sql) return [];
  const tokens = [];
  let lastIndex = 0;
  let match;
  const re = new RegExp(SQL_KEYWORDS.source, 'gi');
  while ((match = re.exec(sql)) !== null) {
    if (match.index > lastIndex) tokens.push({ type: 'plain', value: sql.slice(lastIndex, match.index) });
    tokens.push({ type: 'keyword', value: match[0] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < sql.length) tokens.push({ type: 'plain', value: sql.slice(lastIndex) });
  return tokens;
};

export const QUERY_TYPES = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CUSTOM'];

export const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date Picker' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'textarea', label: 'Textarea' },
];

export const queryTypeBadgeClass = (type) => {
  const map = {
    SELECT: 'badge-select',
    INSERT: 'badge-insert',
    UPDATE: 'badge-update',
    DELETE: 'badge-delete',
    CUSTOM: 'badge-custom',
  };
  return map[type] || 'badge-custom';
};
