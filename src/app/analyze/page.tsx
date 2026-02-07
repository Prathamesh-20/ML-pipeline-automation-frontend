'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, AnalysisResult } from '@/lib/api';

function AnalyzeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const datasetId = searchParams.get('dataset');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string>('');

  useEffect(() => {
    if (datasetId) {
      loadAnalysis();
    }
  }, [datasetId]);

  const loadAnalysis = async (targetCol?: string) => {
    try {
      setLoading(true);
      const result = await api.analyzeDataset(datasetId!, targetCol);
      setAnalysis(result);

      // Auto-select a likely target column only on first load
      if (!targetCol && !selectedTarget) {
        const targetCandidates = result.columns.filter(
          c => c.suggested_role === 'target_candidate'
        );
        if (targetCandidates.length > 0) {
          setSelectedTarget(targetCandidates[0].name);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze dataset');
    } finally {
      setLoading(false);
    }
  };

  // Re-analyze when target column changes
  const handleTargetChange = (newTarget: string) => {
    setSelectedTarget(newTarget);
    if (newTarget) {
      loadAnalysis(newTarget);
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500/20 border-red-500/50 text-red-300';
      case 'medium': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300';
      default: return 'bg-blue-500/20 border-blue-500/50 text-blue-300';
    }
  };

  const handleProceed = () => {
    router.push(`/train?dataset=${datasetId}&target=${selectedTarget}&task=${analysis?.task_recommendation.recommended_task}`);
  };

  if (!datasetId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No dataset selected</h2>
          <Link href="/upload" className="btn-primary">
            Upload a Dataset
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span className="font-bold text-xl">ML Pipeline</span>
          </Link>
          <div className="hidden md:flex items-center gap-4">
            {['Upload', 'Analyze', 'Preprocess', 'Train', 'Results'].map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div className={`step-indicator ${i === 0 ? 'completed' : i === 1 ? 'active' : 'pending'}`}>
                  {i === 0 ? '✓' : i + 1}
                </div>
                <span className={`text-sm ${i <= 1 ? 'text-white' : 'text-white/40'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <div className="pt-28 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-[60vh]">
              <div className="animate-spin text-6xl mb-4">🔄</div>
              <h2 className="text-2xl font-bold mb-2">Analyzing Your Data...</h2>
              <p className="text-white/60">This may take a few seconds</p>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">❌</div>
              <h2 className="text-2xl font-bold mb-4">{error}</h2>
              <Link href="/upload" className="btn-primary">
                Try Again
              </Link>
            </div>
          ) : analysis && (
            <>
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">
                  Data <span className="gradient-text">Analysis Report</span>
                </h1>
                <p className="text-white/60">
                  {analysis.user_guidance.message}
                </p>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="metric-card">
                  <div className="metric-value">{analysis.summary.rows.toLocaleString()}</div>
                  <div className="metric-label">Total Rows</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">{analysis.summary.columns}</div>
                  <div className="metric-label">Columns</div>
                </div>
                <div className="metric-card">
                  <div className={`metric-value ${getQualityColor(analysis.data_quality.score)}`}>
                    {analysis.data_quality.grade}
                  </div>
                  <div className="metric-label">Quality Score: {analysis.data_quality.score}/100</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value capitalize">{analysis.task_recommendation.recommended_task}</div>
                  <div className="metric-label">Recommended Task</div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Data Quality Issues */}
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <span>🔍</span> Data Quality Insights
                  </h3>
                  {analysis.data_quality.issues.length === 0 ? (
                    <div className="p-4 rounded-xl bg-green-500/20 border border-green-500/50 text-green-300">
                      ✅ Your data looks great! No issues detected.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {analysis.data_quality.issues.map((issue, i) => (
                        <div key={i} className={`p-4 rounded-xl border ${getSeverityColor(issue.severity)}`}>
                          <div className="font-semibold mb-1">{issue.message}</div>
                          <div className="text-sm opacity-80">💡 {issue.suggestion}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Task Recommendation */}
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <span>🎯</span> What Should You Do?
                  </h3>
                  <div className="p-4 rounded-xl bg-primary-500/20 border border-primary-500/50 mb-4">
                    <div className="text-lg font-semibold mb-2 capitalize">
                      Recommended: {analysis.task_recommendation.recommended_task}
                    </div>
                    <div className="text-white/80">{analysis.task_recommendation.reason}</div>
                    <div className="mt-2 text-sm text-white/60">
                      Confidence: {(analysis.task_recommendation.confidence * 100).toFixed(0)}%
                    </div>
                  </div>

                  {/* Target Column Selection */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">
                      Select Target Column (what you want to predict):
                    </label>
                    <select
                      value={selectedTarget}
                      onChange={(e) => handleTargetChange(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500"
                    >
                      <option value="">Choose a column...</option>
                      {analysis.columns.map(col => (
                        <option key={col.name} value={col.name}>
                          {col.name} ({col.dtype})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Columns Overview */}
                <div className="glass rounded-2xl p-6 lg:col-span-2">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <span>📊</span> Column Details
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Column Name</th>
                          <th>Data Type</th>
                          <th>Missing</th>
                          <th>Unique Values</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analysis.columns.map(col => (
                          <tr key={col.name}>
                            <td className="font-medium">{col.name}</td>
                            <td>
                              <span className={`px-2 py-1 rounded-md text-xs ${col.is_numeric ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'}`}>
                                {col.dtype}
                              </span>
                            </td>
                            <td>
                              <span className={col.missing > 0 ? 'text-yellow-400' : 'text-green-400'}>
                                {col.missing} ({col.missing_pct.toFixed(1)}%)
                              </span>
                            </td>
                            <td>{col.unique}</td>
                            <td className="capitalize text-white/60">{col.suggested_role?.replace('_', ' ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Algorithm Recommendations */}
                <div className="glass rounded-2xl p-6 lg:col-span-2">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <span>🤖</span> Recommended Algorithms
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {analysis.algorithm_recommendations.map(algo => (
                      <div
                        key={algo.id}
                        className={`p-4 rounded-xl border transition-all ${algo.recommended ? 'bg-primary-500/20 border-primary-500/50' : 'bg-white/5 border-white/10'}`}
                      >
                        <div className="font-semibold mb-1 flex items-center gap-2">
                          {algo.name}
                          {algo.recommended && <span className="text-xs bg-green-500/30 text-green-300 px-2 py-0.5 rounded-full">Recommended</span>}
                        </div>
                        <div className="text-sm text-white/60">{algo.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 text-center">
                <button
                  onClick={handleProceed}
                  disabled={!selectedTarget}
                  className="btn-primary text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue to Training →
                </button>
                <p className="mt-2 text-white/40 text-sm">
                  {selectedTarget ? `Target: ${selectedTarget}` : 'Select a target column to continue'}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-6xl">🔄</div>
      </div>
    }>
      <AnalyzeContent />
    </Suspense>
  );
}
