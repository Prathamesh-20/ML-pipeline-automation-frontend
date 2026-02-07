'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, TrainingResult } from '@/lib/api';

function TrainContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const datasetId = searchParams.get('dataset');
  const targetColumn = searchParams.get('target');
  const taskType = searchParams.get('task') || 'classification';

  const [algorithms, setAlgorithms] = useState<any>(null);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('');
  const [hyperparameters, setHyperparameters] = useState<Record<string, any>>({});
  const [training, setTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [result, setResult] = useState<TrainingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAlgorithms();
  }, []);

  const loadAlgorithms = async () => {
    try {
      const algos = await api.getAlgorithms();
      setAlgorithms(algos);

      // Auto-select first recommended algorithm
      const taskAlgos = algos[taskType] || [];
      const recommended = taskAlgos.find((a: any) => a.recommended);
      if (recommended) {
        setSelectedAlgorithm(recommended.id);
        // Set default hyperparameters
        const defaults: Record<string, any> = {};
        recommended.hyperparameters?.forEach((hp: any) => {
          defaults[hp.name] = hp.default;
        });
        setHyperparameters(defaults);
      }
    } catch (err) {
      console.error('Failed to load algorithms:', err);
    }
  };

  const handleTrain = async () => {
    console.log('handleTrain called');
    console.log('datasetId:', datasetId);
    console.log('targetColumn:', targetColumn);
    console.log('taskType:', taskType);
    console.log('selectedAlgorithm:', selectedAlgorithm);
    console.log('hyperparameters:', hyperparameters);

    setTraining(true);
    setError(null);
    setTrainingProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setTrainingProgress(prev => Math.min(prev + 5, 90));
    }, 300);

    try {
      console.log('Calling api.trainModel...');
      const trainingResult = await api.trainModel({
        dataset_id: datasetId!,
        target_column: targetColumn!,
        task_type: taskType,
        algorithm: selectedAlgorithm,
        hyperparameters,
      });

      console.log('Training result:', trainingResult);
      setTrainingProgress(100);
      setResult(trainingResult);
    } catch (err: any) {
      console.error('Training error:', err);
      setError(err.message || 'Training failed');
    } finally {
      clearInterval(progressInterval);
      setTraining(false);
    }
  };

  const currentAlgos = algorithms?.[taskType] || [];
  const selectedAlgo = currentAlgos.find((a: any) => a.id === selectedAlgorithm);

  if (!datasetId || !targetColumn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Missing required parameters</h2>
          <Link href="/upload" className="btn-primary">
            Start Over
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
                <div className={`step-indicator ${i < 3 ? 'completed' : i === 3 ? 'active' : 'pending'}`}>
                  {i < 3 ? '✓' : i + 1}
                </div>
                <span className={`text-sm ${i <= 3 ? 'text-white' : 'text-white/40'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <div className="pt-28 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Train Your <span className="gradient-text">Model</span>
            </h1>
            <p className="text-white/60">
              Select an algorithm and start training. We'll show you the results!
            </p>
          </div>

          {/* Training Config */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Task Info */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">📋 Training Configuration</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-white/60">Task Type:</span>
                  <span className="font-medium capitalize">{taskType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Target Column:</span>
                  <span className="font-medium">{targetColumn}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Dataset:</span>
                  <span className="font-medium">{datasetId}</span>
                </div>
              </div>
            </div>

            {/* Algorithm Selection */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">🤖 Select Algorithm</h3>
              <div className="space-y-2">
                {currentAlgos.map((algo: any) => (
                  <button
                    key={algo.id}
                    onClick={() => {
                      setSelectedAlgorithm(algo.id);
                      const defaults: Record<string, any> = {};
                      algo.hyperparameters?.forEach((hp: any) => {
                        defaults[hp.name] = hp.default;
                      });
                      setHyperparameters(defaults);
                    }}
                    className={`w-full p-4 rounded-xl border text-left transition-all ${selectedAlgorithm === algo.id
                      ? 'bg-primary-500/20 border-primary-500'
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{algo.name}</span>
                      {algo.recommended && (
                        <span className="text-xs bg-green-500/30 text-green-300 px-2 py-0.5 rounded-full">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/60 mt-1">{algo.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Hyperparameters */}
          {selectedAlgo?.hyperparameters?.length > 0 && (
            <div className="glass rounded-2xl p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4">⚙️ Hyperparameters</h3>
              <p className="text-white/60 text-sm mb-4">
                Adjust these settings to fine-tune your model. Default values work well for most cases.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {selectedAlgo.hyperparameters.map((hp: any) => {
                  // Safely get options array
                  const options = Array.isArray(hp.options) ? hp.options :
                    (hp.options ? Object.values(hp.options) : []);
                  // Safely get range values
                  const rangeMin = Array.isArray(hp.range) ? hp.range[0] :
                    (hp.range ? hp.range[0] ?? hp.range['0'] : undefined);
                  const rangeMax = Array.isArray(hp.range) ? hp.range[1] :
                    (hp.range ? hp.range[1] ?? hp.range['1'] : undefined);

                  return (
                    <div key={hp.name}>
                      <label className="block text-sm font-medium mb-2 capitalize">
                        {String(hp.name).replace('_', ' ')}
                      </label>
                      {hp.type === 'choice' && options.length > 0 ? (
                        <select
                          value={hyperparameters[hp.name] || hp.default || ''}
                          onChange={(e) => setHyperparameters({
                            ...hyperparameters,
                            [hp.name]: e.target.value
                          })}
                          className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white"
                        >
                          {options.map((opt: any, idx: number) => (
                            <option key={idx} value={String(opt)}>{String(opt)}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          value={hyperparameters[hp.name] ?? hp.default ?? ''}
                          onChange={(e) => setHyperparameters({
                            ...hyperparameters,
                            [hp.name]: parseFloat(e.target.value)
                          })}
                          min={rangeMin}
                          max={rangeMax}
                          className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white"
                        />
                      )}
                      {rangeMin !== undefined && rangeMax !== undefined && (
                        <p className="text-xs text-white/40 mt-1">
                          Range: {String(rangeMin)} - {String(rangeMax)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Training Button */}
          {!result && (
            <div className="text-center mb-8">
              <button
                onClick={handleTrain}
                disabled={!selectedAlgorithm || training}
                className="btn-primary text-lg disabled:opacity-50"
              >
                {training ? 'Training...' : '🚀 Start Training'}
              </button>
            </div>
          )}

          {/* Training Progress */}
          {training && (
            <div className="glass rounded-2xl p-6 mb-8">
              <div className="flex justify-between mb-2">
                <span>Training in progress...</span>
                <span>{trainingProgress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${trainingProgress}%` }} />
              </div>
              <p className="text-sm text-white/60 mt-2">
                This may take a few seconds depending on your dataset size.
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-300 mb-8">
              ⚠️ {error}
            </div>
          )}

          {/* Results */}
          {result && result.success && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-green-500/20 border border-green-500/50">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">🎉</span>
                  <div>
                    <h3 className="text-xl font-bold">Training Complete!</h3>
                    <p className="text-white/60">{result.user_guidance?.message || 'Your model has been saved.'}</p>
                  </div>
                </div>
              </div>

              {/* Preprocessing Applied */}
              {result.preprocessing_applied && result.preprocessing_applied.length > 0 && (
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-xl font-semibold mb-4">⚙️ Auto-Preprocessing Applied</h3>
                  <p className="text-white/60 text-sm mb-4">
                    The following preprocessing steps were automatically applied to your data:
                  </p>
                  <div className="space-y-3">
                    {result.preprocessing_applied.map((step: any, i: number) => (
                      <div key={i} className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">✓</span>
                          <span className="font-semibold text-blue-300">{step.step}</span>
                        </div>
                        <p className="text-white/70 text-sm">{step.description}</p>
                        {step.columns_affected && Array.isArray(step.columns_affected) && (
                          <p className="text-white/50 text-xs mt-1">
                            Columns: {step.columns_affected.join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metrics */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-4">📊 Model Performance</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {Object.entries(result.metrics)
                    .filter(([_, value]) => typeof value !== 'object' || value === null)
                    .map(([key, value]) => (
                      <div key={key} className="p-4 rounded-xl bg-white/5 text-center">
                        <div className="text-2xl font-bold gradient-text">
                          {typeof value === 'number'
                            ? (value > 1 ? value.toFixed(2) : (value * 100).toFixed(1) + '%')
                            : String(value ?? '')}
                        </div>
                        <div className="text-sm text-white/60 capitalize">
                          {String(key).replace(/_/g, ' ')}
                        </div>
                      </div>
                    ))}
                </div>

                {/* Interpretation */}
                {result.interpretation && typeof result.interpretation === 'object' && (
                  <div className="space-y-2">
                    <h4 className="font-medium mb-2">💡 What does this mean?</h4>
                    {Object.entries(result.interpretation)
                      .filter(([_, value]) => typeof value !== 'object' || value === null)
                      .map(([key, value]) => (
                        <div key={key} className="p-3 rounded-xl bg-white/5 text-sm">
                          <span className="font-medium capitalize">{String(key).replace(/_/g, ' ')}: </span>
                          <span className="text-white/80">{String(value ?? '')}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Feature Importance */}
              {result.feature_importance && result.feature_importance.length > 0 && (
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-xl font-semibold mb-4">📈 Feature Importance</h3>
                  <p className="text-white/60 text-sm mb-4">
                    These features have the most impact on predictions:
                  </p>
                  <div className="space-y-3">
                    {result.feature_importance.slice(0, 5).map((f, i) => (
                      <div key={f.feature} className="flex items-center gap-3">
                        <div className="w-8 text-center font-bold text-primary-400">#{i + 1}</div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span>{f.feature}</span>
                            <span className="text-white/60">{(f.importance * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary-500 to-accent-500"
                              style={{ width: `${f.importance * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Steps */}
              <div className="glass rounded-2xl p-6 text-center">
                <h3 className="text-xl font-semibold mb-4">🚀 What's Next?</h3>
                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={() => {
                      if (result?.model_id) {
                        window.open(`http://localhost:8000/api/models/${result.model_id}/download`, '_blank');
                      }
                    }}
                    className="btn-secondary"
                  >
                    📥 Download Model
                  </button>
                  <button
                    onClick={() => alert('Prediction page coming soon! You can use the API at /api/predict')}
                    className="btn-secondary"
                  >
                    🔮 Make Predictions
                  </button>
                  <button
                    onClick={() => setResult(null)}
                    className="btn-secondary"
                  >
                    🔄 Try Another Algorithm
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function TrainPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-6xl">🔄</div>
      </div>
    }>
      <TrainContent />
    </Suspense>
  );
}
