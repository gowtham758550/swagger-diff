
'use client';

import { useState } from 'react';
import axios from 'axios';

interface EndpointDiff {
  method: string;
  path: string;
  summary?: string;
  diffs?: string[];
}

interface DiffResult {
  added: EndpointDiff[];
  removed: EndpointDiff[];
  modified: EndpointDiff[];
}

export default function Home() {
  const [oldSource, setOldSource] = useState('https://petstore.swagger.io/v2/swagger.json');
  const [newSource, setNewSource] = useState('https://petstore.swagger.io/v2/swagger.json');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState('');
  const [exportOptions, setExportOptions] = useState({
    added: true,
    modified: true,
    removed: false
  });

  const handleCompare = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await axios.post('/api/compare', {
        oldSource,
        newSource
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!result) return;
    let content = `Swagger Diff Summary\nGenerated on: ${new Date().toLocaleString()}\n\n`;

    if (exportOptions.added && result.added.length > 0) {
      content += `=== ADDED ENDPOINTS (${result.added.length}) ===\n`;
      result.added.forEach(item => {
        content += `[${item.method}] ${item.path}\n`;
        if (item.summary) content += `Summary: ${item.summary}\n`;
        content += `\n`;
      });
    }

    if (exportOptions.modified && result.modified.length > 0) {
      content += `=== MODIFIED ENDPOINTS (${result.modified.length}) ===\n`;
      result.modified.forEach(item => {
        content += `[${item.method}] ${item.path}\n`;
        if (item.summary) content += `Summary: ${item.summary}\n`;
        if (item.diffs) {
          content += `Changes:\n`;
          item.diffs.forEach(diff => content += `  - ${diff}\n`);
        }
        content += `\n`;
      });
    }

    if (exportOptions.removed && result.removed.length > 0) {
      content += `=== REMOVED ENDPOINTS (${result.removed.length}) ===\n`;
      result.removed.forEach(item => {
        content += `[${item.method}] ${item.path}\n`;
        content += `\n`;
      });
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swagger-diff-summary-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const MethodBadge = ({ method }: { method: string }) => {
    const colors: Record<string, string> = {
      GET: 'bg-blue-100 text-blue-800',
      POST: 'bg-green-100 text-green-800',
      PUT: 'bg-yellow-100 text-yellow-800',
      DELETE: 'bg-red-100 text-red-800',
      PATCH: 'bg-purple-100 text-purple-800',
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-bold ${colors[method] || 'bg-gray-100'}`}>
        {method}
      </span>
    );
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-indigo-700">Swagger Diff Tool</h1>

        {/* Input Section */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Old Swagger / OpenAPI URL</label>
              <input
                type="text"
                value={oldSource}
                onChange={(e) => setOldSource(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Swagger / OpenAPI URL</label>
              <input
                type="text"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={handleCompare}
              disabled={loading}
              className={`w-full py-2 px-4 rounded font-bold text-white transition-colors ${loading ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
            >
              {loading ? 'Comparing...' : 'Compare Versions'}
            </button>
          </div>
          {error && <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">{error}</div>}
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            {/* Export Controls */}
            <div className="bg-white p-4 rounded shadow flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <span className="font-bold text-gray-700">Export:</span>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportOptions.added}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, added: e.target.checked }))}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">Added</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportOptions.modified}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, modified: e.target.checked }))}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">Modified</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportOptions.removed}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, removed: e.target.checked }))}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">Removed</span>
                </label>
              </div>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 font-medium text-sm transition-colors"
              >
                Download Summary (.txt)
              </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded border-l-4 border-green-500">
                <h3 className="text-lg font-bold text-green-700">Added</h3>
                <p className="text-2xl">{result.added.length}</p>
              </div>
              <div className="bg-red-50 p-4 rounded border-l-4 border-red-500">
                <h3 className="text-lg font-bold text-red-700">Removed</h3>
                <p className="text-2xl">{result.removed.length}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded border-l-4 border-yellow-500">
                <h3 className="text-lg font-bold text-yellow-700">Modified</h3>
                <p className="text-2xl">{result.modified.length}</p>
              </div>
            </div>

            {/* Detailed Lists */}
            {result.added.length > 0 && (
              <div className="bg-white p-6 rounded shadow border-t-4 border-green-400">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                  Added Endpoints
                  <span className="ml-2 text-sm font-normal text-gray-500">(New Scripts Needed)</span>
                </h2>
                <ul className="space-y-2">
                  {result.added.map((item, i) => (
                    <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-green-50 rounded">
                      <div className="flex items-center space-x-3">
                        <MethodBadge method={item.method} />
                        <span className="font-mono text-sm">{item.path}</span>
                      </div>
                      <span className="text-sm text-gray-600 mt-1 sm:mt-0">{item.summary}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.removed.length > 0 && (
              <div className="bg-white p-6 rounded shadow border-t-4 border-red-400">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                  Removed Endpoints
                </h2>
                <ul className="space-y-2">
                  {result.removed.map((item, i) => (
                    <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-red-50 rounded">
                      <div className="flex items-center space-x-3">
                        <MethodBadge method={item.method} />
                        <span className="font-mono text-sm">{item.path}</span>
                      </div>
                      <span className="text-sm text-gray-600 mt-1 sm:mt-0">{item.summary}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.modified.length > 0 && (
              <div className="bg-white p-6 rounded shadow border-t-4 border-yellow-400">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
                  Modified Endpoints
                </h2>
                <ul className="space-y-4">
                  {result.modified.map((item, i) => (
                    <li key={i} className="p-4 bg-yellow-50 rounded">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <MethodBadge method={item.method} />
                          <span className="font-mono text-sm">{item.path}</span>
                        </div>
                        <span className="text-sm text-gray-600">{item.summary}</span>
                      </div>
                      {item.diffs && (
                        <div className="ml-0 sm:ml-12 text-sm text-gray-700 bg-white p-2 rounded border border-yellow-200">
                          <strong className="block mb-1 text-xs uppercase tracking-wide text-gray-500">Changes:</strong>
                          <ul className="list-disc list-inside">
                            {item.diffs.map((diff, j) => (
                              <li key={j}>{diff}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SEO Content Section */}
      <section className="max-w-4xl mx-auto mt-16 pt-8 border-t border-gray-200 text-gray-600">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">How to Compare Swagger and OpenAPI Specifications?</h2>
        <p className="mb-4">
          The <strong>Swagger Diff Tool</strong> is the easiest way to detect breaking changes in your API.
          Simply upload your old and new <strong>OpenAPI (formerly Swagger) specifications</strong> to identify
          added, removed, or modified endpoints instantly.
        </p>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Why use an API Comparison Tool?</h2>
        <ul className="list-disc pl-6 space-y-2 mb-6">
          <li><strong>Performance Testing:</strong> Quickly identify new endpoints that need load testing scripts.</li>
          <li><strong>API Versioning:</strong> ensuring your API updates don't inadvertently break existing clients.</li>
          <li><strong>Documentation Review:</strong> Verify that all planned changes are correctly reflected in the spec.</li>
        </ul>
        <p>
          Our tool supports JSON and YAML formats and works with all versions of OpenAPI (2.0 and 3.0+).
        </p>
      </section>
    </main>
  );
}
