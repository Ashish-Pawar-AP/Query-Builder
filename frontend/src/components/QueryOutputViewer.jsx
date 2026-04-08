import { useState } from 'react';
import { Copy, Check, Download, Code2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { highlightSQL } from '../utils/queryEngine';

const SQL_KEYWORDS_RE = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|LIKE|IS|NULL|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|AS|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CREATE|TABLE|DROP|ALTER|INDEX|PRIMARY|KEY|FOREIGN|REFERENCES|CASCADE|DEFAULT|UNIQUE)\b/g;

function HighlightedSQL({ sql }) {
  if (!sql) return null;
  const tokens = highlightSQL(sql);
  return (
    <code className="font-mono text-sm leading-relaxed">
      {tokens.map((token, i) =>
        token.type === 'keyword'
          ? <span key={i} className="text-acid-300 font-600">{token.value}</span>
          : <span key={i} className="text-ink-200">{token.value}</span>
      )}
    </code>
  );
}

function validateSQL(sql) {
  const warnings = [];
  if (!sql.trim()) return warnings;
  if (sql.includes('{{')) warnings.push('Some placeholders are not filled in');
  if (/DELETE\s+FROM\s+\w+\s*;?\s*$/i.test(sql) && !sql.includes('WHERE'))
    warnings.push('DELETE without WHERE clause — this will delete all rows');
  if (/UPDATE\s+\w+\s+SET\s+.+/i.test(sql) && !sql.includes('WHERE'))
    warnings.push('UPDATE without WHERE clause — this will update all rows');
  return warnings;
}

export default function QueryOutputViewer({ sql, onExport }) {
  const [copied, setCopied] = useState(false);
  const warnings = validateSQL(sql || '');

  const handleCopy = async () => {
    if (!sql) return;
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format) => {
    if (!sql) return;
    const content = format === 'sql' ? sql : JSON.stringify({ sql, generatedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported as .${format}`);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 size={15} className="text-acid-400" />
          <span className="font-display font-600 text-sm text-ink-200">Generated SQL</span>
          {sql && <span className="badge bg-acid-400/10 text-acid-400 border border-acid-400/20">{sql.length} chars</span>}
        </div>
        {sql && (
          <div className="flex items-center gap-2">
            <div className="relative group">
              <button className="btn-secondary text-xs py-1.5 px-3 gap-1.5">
                <Download size={12} />
                Export
              </button>
              <div className="absolute right-0 top-full mt-1 bg-ink-800 border border-ink-700 rounded-lg overflow-hidden z-10 hidden group-hover:block min-w-[120px]">
                <button onClick={() => handleDownload('sql')} className="w-full px-3 py-2 text-xs text-left text-ink-300 hover:bg-ink-700 font-mono">.sql file</button>
                <button onClick={() => handleDownload('json')} className="w-full px-3 py-2 text-xs text-left text-ink-300 hover:bg-ink-700 font-mono">.json file</button>
              </div>
            </div>
            <button onClick={handleCopy} className={`btn-primary text-xs py-1.5 px-3 gap-1.5 ${copied ? 'bg-green-500 hover:bg-green-500' : ''}`}>
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <AlertCircle size={13} className="text-yellow-400 flex-shrink-0" />
              <span className="text-xs text-yellow-400 font-mono">{w}</span>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <div className={`min-h-[100px] p-4 rounded-lg bg-ink-950 border ${sql ? 'border-acid-400/20' : 'border-ink-800'} overflow-x-auto`}>
          {sql ? (
            <HighlightedSQL sql={sql} />
          ) : (
            <p className="text-ink-600 font-mono text-sm italic">Fill in the form above to generate your SQL query...</p>
          )}
        </div>
        {sql && <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-acid-400 animate-pulse-slow" />}
      </div>
    </div>
  );
}
